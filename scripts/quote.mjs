const RATES = ['tax_rate', 'service_rate', 'tip_rate'];
const LABEL = { tax_rate: 'tax', service_rate: 'service charge', tip_rate: 'tip' };
const num = (v, name) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`${name} must be a number of 0 or more`); return v; };

/**
 * All-in cost of a quote. A rate of 0 means "confirmed none or already included";
 * null means "not stated", which is reported as an open question and never treated as zero silently.
 */
export function allIn(quote, guests = quote.guests) {
  if (!Number.isInteger(guests) || guests < 1) throw new Error('guests must be a whole number of 1 or more');
  if (!quote.currency) throw new Error('currency is required');
  const open = [], estimates = [];
  let spend = 0, outside = 0;
  for (const line of quote.lines || []) {
    if (!['event', 'guest'].includes(line.per)) throw new Error(`"${line.label}": per must be "event" or "guest"`);
    if (line.amount == null) { open.push(`Price for ${line.label}`); continue; }
    const cost = num(line.amount, line.label) * (line.per === 'guest' ? guests : 1);
    if (line.estimate) estimates.push(line.label);
    if (line.counts_to_minimum === false) outside += cost; else spend += cost;
  }
  const shortfall = quote.minimum_spend == null ? 0 : Math.max(0, num(quote.minimum_spend, 'minimum_spend') - spend);
  const subtotal = spend + shortfall + outside;
  const extra = {};
  for (const r of RATES) {
    if (quote[r] == null) { open.push(`Is ${LABEL[r]} included, and if not, what rate?`); extra[r] = 0; }
    else { if (num(quote[r], r) > 1) throw new Error(`${r} must be a fraction, such as 0.2 for 20%`); extra[r] = subtotal * quote[r]; }
  }
  if (quote.minimum_spend === undefined) open.push('Is there a minimum spend?');
  if (quote.max_guests != null && guests > quote.max_guests) open.push(`Can it hold ${guests}? The quote covers up to ${quote.max_guests}`);
  const total = subtotal + extra.tax_rate + extra.service_rate + extra.tip_rate;
  const out = { currency: quote.currency, guests, subtotal, shortfall, tax: extra.tax_rate, service: extra.service_rate, tip: extra.tip_rate, total, perGuest: total / guests, estimates, open: [...open, ...(quote.open_questions || [])] };
  if (quote.fx) {
    if (!quote.fx.to || !quote.fx.date || !quote.fx.source) throw new Error('fx needs to, rate, date and source');
    out.converted = { currency: quote.fx.to, total: total * num(quote.fx.rate, 'fx.rate'), date: quote.fx.date };
  }
  return out;
}
