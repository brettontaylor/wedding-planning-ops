const valid = v => typeof v === 'number' && v >= 1 && v <= 5;

/** Weighted average of the criteria that have a score. Missing criteria lower coverage, never the score. */
export function weighted(weights, scores) {
  let sum = 0, used = 0, all = 0;
  for (const [key, weight] of Object.entries(weights)) {
    all += weight;
    if (scores?.[key] == null) continue;
    if (!valid(scores[key])) throw new Error(`Score for "${key}" must be from 1 to 5`);
    sum += scores[key] * weight; used += weight;
  }
  return { score: used ? sum / used : null, coverage: all ? used / all : 0 };
}

export function scoreOption(couple, sheet) {
  const partners = couple.partners.map(p => {
    const own = sheet.partners?.[p.name];
    return { name: p.name, own: Boolean(own && Object.keys(own).length), ...weighted(p.weights, own) };
  });
  const suggested = Object.fromEntries(Object.entries(sheet.evidence || {}).map(([k, e]) => [k, e.score]));
  const guides = couple.partners.map(p => weighted(p.weights, suggested)).filter(r => r.score != null);
  const both = partners.length > 0 && partners.every(p => p.score != null);
  const mean = list => list.reduce((t, r) => t + r.score, 0) / list.length;
  const [a, b] = couple.partners.map(p => sheet.partners?.[p.name] || {});
  const differences = b ? Object.keys(a).filter(k => a[k] != null && b[k] != null && Math.abs(a[k] - b[k]) >= 2)
    .map(k => ({ criterion: k, scores: { [couple.partners[0].name]: a[k], [couple.partners[1].name]: b[k] } })) : [];
  return {
    id: sheet.id, partners, differences,
    together: both ? mean(partners) : null,
    suggested: guides.length ? mean(guides) : null,
    coverage: both ? Math.min(...partners.map(p => p.coverage)) : (guides.length ? Math.min(...guides.map(g => g.coverage)) : 0),
    dealbreakers: sheet.dealbreakers || [],
  };
}

/** Options that hit a dealbreaker go last. Options both partners scored come before suggestions. */
export function rank(results) {
  const key = r => [r.dealbreakers.length ? 1 : 0, r.together == null ? 1 : 0, -(r.together ?? r.suggested ?? 0)];
  return [...results].sort((x, y) => { const a = key(x), b = key(y); return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; });
}
