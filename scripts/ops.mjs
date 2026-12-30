#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import * as L from './lib.mjs';
import { scoreOption, rank } from './score.mjs';
import { allIn } from './quote.mjs';

const HELP = `wedding-planning-ops

  init --dir <folder>              create a private wedding folder and remember it
  check                            find problems in your files
  add --name <n> [--type venue]    add a vendor (also --event --link --place --contact)
  set <id> --status <s> [...]      update a vendor: any column, such as --due 2027-05-01
  compare [--event <name>]         rank scored options and show disagreements
  quote <id> [--guests <n>]        all-in cost and open questions
  status                           what is due, who has not replied, budget position

  --dir <folder> works with every command. Nothing here sends, books or pays.`;

function parseArgs(argv) {
  const flags = {}, words = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2), next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) throw new Error(`--${key} needs a value`);
      flags[key.replaceAll('-', '_')] = next; i++;
    } else words.push(argv[i]);
  }
  return { flags, words };
}
const money = (n, c) => `${c} ${Math.round(n).toLocaleString('en-US')}`;
const one = n => (n == null ? '-' : n.toFixed(1));
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map(r => `| ${r.map(c => String(c).replaceAll('|', '/').replace(/\r?\n/g, ' ')).join(' | ')} |`).join('\n');
const sheets = dir => { const d = path.join(dir, 'scores'); return fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).map(f => L.readJson(path.join(d, f))) : []; };

function init({ flags }) {
  if (!flags.dir) throw new Error('init needs --dir <folder outside this repo>');
  const dir = L.assertSafeDir(flags.dir);
  for (const d of ['data', 'scores', 'quotes', 'drafts', 'reports']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  const keep = (file, text) => { const p = path.join(dir, file); if (!fs.existsSync(p)) { fs.writeFileSync(p, text); console.log(`created ${file}`); } else console.log(`kept ${file}`); };
  keep('couple.json', fs.readFileSync(path.join(L.REPO, 'templates/couple.json'), 'utf8'));
  keep('data/vendors.csv', L.toCsv(L.VENDOR_COLUMNS, []));
  keep('data/tasks.csv', L.toCsv(L.TASK_COLUMNS, []));
  keep('data/budget.csv', L.toCsv(L.BUDGET_COLUMNS, []));
  if (!L.inside(dir, L.REPO)) L.writeJson(L.POINTER, { dir });
  console.log(`Wedding folder: ${dir}`);
  warnIfTracked(dir);
}

/** A private folder inside another git project would be uploaded with it. */
function warnIfTracked(dir) {
  const git = (...a) => spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8' });
  if (L.inside(dir, L.REPO) || git('rev-parse', '--is-inside-work-tree').stdout?.trim() !== 'true') return;
  if (git('check-ignore', '-q', 'data/vendors.csv').status !== 0)
    console.log('Warning: this folder is inside a git project, so your guest list could be uploaded with it. Add the folder to that project\'s .gitignore, and keep a separate backup.');
}

function check(dir) {
  const bad = [], tell = m => bad.push(m), attempt = fn => { try { return fn(); } catch (e) { tell(e.message); } };
  const couple = attempt(() => L.readJson(path.join(dir, 'couple.json')));
  if (couple) {
    if (!Array.isArray(couple.partners) || couple.partners.length !== 2) tell('couple.json: list exactly two partners');
    else for (const p of couple.partners) {
      if (!p.name) tell('couple.json: a partner has no name');
      for (const [k, w] of Object.entries(p.weights || {})) if (!(w >= 0 && w <= 5)) tell(`couple.json: ${p.name}'s weight for "${k}" must be 0 to 5`);
    }
  }
  const v = attempt(() => L.readTable(dir, 'vendors.csv', L.VENDOR_COLUMNS))?.rows || [], ids = new Set();
  for (const r of v) {
    attempt(() => L.assertId(r.id));
    if (ids.has(r.id)) tell(`vendors.csv: "${r.id}" appears twice`); ids.add(r.id);
    if (!L.STATUSES.includes(r.status)) tell(`vendors.csv: "${r.id}" has unknown status "${r.status}"`);
    for (const c of ['due', 'last_contact']) if (r[c] && !L.isDate(r[c])) tell(`vendors.csv: "${r.id}" has a bad ${c} date "${r[c]}"`);
  }
  for (const t of attempt(() => L.readTable(dir, 'tasks.csv', L.TASK_COLUMNS))?.rows || []) if (t.due && !L.isDate(t.due)) tell(`tasks.csv: "${t.task}" has a bad due date "${t.due}"`);
  const known = new Set(couple?.partners?.flatMap?.(p => Object.keys(p.weights || {})) || []);
  for (const s of attempt(() => sheets(dir)) || []) {
    if (!ids.has(s.id)) tell(`scores: "${s.id}" is not in vendors.csv`);
    for (const [k, e] of Object.entries(s.evidence || {})) {
      if (!known.has(k)) tell(`scores: "${s.id}" uses unknown criterion "${k}"`);
      if (e.score != null && !(e.source && L.isDate(e.checked))) tell(`scores: "${s.id}" / "${k}" needs a source and a checked date`);
    }
    if (couple) attempt(() => scoreOption(couple, s));
  }
  const q = path.join(dir, 'quotes');
  if (fs.existsSync(q)) for (const f of fs.readdirSync(q).filter(f => f.endsWith('.json'))) attempt(() => {
    const quote = L.readJson(path.join(q, f)); allIn(quote);
    if (!quote.source || !L.isDate(quote.date)) tell(`quotes/${f}: needs a source and a date`);
    if (!ids.has(quote.id)) tell(`quotes/${f}: "${quote.id}" is not in vendors.csv`);
  });
  if (bad.length) { console.log(bad.map(b => `- ${b}`).join('\n')); process.exitCode = 1; } else console.log('No problems found.');
}

function applyFlags(row, flags, columns) {
  for (const [k, val] of Object.entries(flags)) {
    if (k === 'dir') continue;
    if (k === 'id' || !columns.includes(k)) throw new Error(`Unknown column "${k}"`);
    if (k === 'status' && !L.STATUSES.includes(val)) throw new Error(`Status must be one of: ${L.STATUSES.join(', ')}`);
    if (['due', 'last_contact'].includes(k) && val && !L.isDate(val)) throw new Error(`${k} must look like 2027-05-01`);
    row[k] = val;
  }
}
function add(dir, { flags }) {
  if (!flags.name) throw new Error('add needs --name');
  const t = L.readTable(dir, 'vendors.csv', L.VENDOR_COLUMNS), id = L.assertId(L.slug(flags.name));
  if (t.rows.some(r => r.id === id)) throw new Error(`"${id}" is already in vendors.csv`);
  const row = { ...Object.fromEntries(t.columns.map(c => [c, ''])), id, type: 'venue', status: 'found' };
  applyFlags(row, flags, t.columns); t.rows.push(row); L.writeTable(dir, 'vendors.csv', t);
  console.log(`Added ${id}`);
}
function set(dir, { flags, words }) {
  const t = L.readTable(dir, 'vendors.csv', L.VENDOR_COLUMNS), row = t.rows.find(r => r.id === words[0]);
  if (!row) throw new Error(`No vendor with id "${words[0]}"`);
  applyFlags(row, flags, t.columns); L.writeTable(dir, 'vendors.csv', t);
  console.log(`Updated ${row.id}`);
}

function compare(dir, { flags }) {
  const couple = L.readJson(path.join(dir, 'couple.json')), v = new Map(L.readTable(dir, 'vendors.csv', L.VENDOR_COLUMNS).rows.map(r => [r.id, r]));
  const res = rank(sheets(dir).filter(s => !flags.event || v.get(s.id)?.event === flags.event).map(s => scoreOption(couple, s)));
  if (!res.length) return console.log('Nothing scored yet.');
  console.log(table(['Option', ...couple.partners.map(p => p.name), 'Together', 'Suggested', 'Scored', 'Dealbreakers'],
    res.map(r => [v.get(r.id)?.name || r.id, ...r.partners.map(p => one(p.score)), one(r.together), one(r.suggested), `${Math.round(r.coverage * 100)}%`, r.dealbreakers.join('; ') || 'none'])));
  const diff = res.flatMap(r => r.differences.map(d => `- ${v.get(r.id)?.name || r.id}, ${d.criterion}: ${Object.entries(d.scores).map(([n, s]) => `${n} ${s}`).join(', ')}`));
  if (diff.length) console.log(`\nWhere you disagree by 2 or more:\n${diff.join('\n')}`);
  const wait = res.flatMap(r => r.partners.filter(p => !p.own).map(p => `- ${p.name}: ${v.get(r.id)?.name || r.id}`));
  if (wait.length) console.log(`\nStill to score:\n${wait.join('\n')}`);
}

function quote(dir, { flags, words }) {
  const q = L.readJson(path.join(dir, 'quotes', `${L.assertId(words[0])}.json`)), r = allIn(q, flags.guests === undefined ? q.guests : Number(flags.guests));
  const rows = [['Subtotal', r.subtotal], ['of which minimum-spend top-up', r.shortfall], ['Service', r.service], ['Tax', r.tax], ['Tip', r.tip], ['Total', r.total], ['Per guest', r.perGuest]];
  console.log(`${q.id}, ${r.guests} guests, from ${q.source} on ${q.date}\n`);
  console.log(table(['', r.currency], rows.filter(([k, n]) => n || /Sub|Total|Per/.test(k)).map(([k, n]) => [k, money(n, r.currency)])));
  if (r.converted) console.log(`\nAbout ${money(r.converted.total, r.converted.currency)} at the ${r.converted.date} rate.`);
  if (r.estimates.length) console.log(`\nEstimates, not quoted: ${r.estimates.join(', ')}`);
  if (r.open.length) console.log(`\nThe total may rise. Still to ask:\n${r.open.map(o => `- ${o}`).join('\n')}`);
}

function status(dir) {
  const now = L.today(), soon = new Date(Date.parse(now) + 14 * 864e5).toISOString().slice(0, 10);
  const v = L.readTable(dir, 'vendors.csv', L.VENDOR_COLUMNS).rows, live = v.filter(r => !['booked', 'declined'].includes(r.status));
  const due = [...L.readTable(dir, 'tasks.csv', L.TASK_COLUMNS).rows.filter(t => t.due && t.status !== 'done').map(t => [t.due, t.task, t.owner]),
    ...v.filter(r => r.due && r.status !== 'declined').map(r => [r.due, `${r.name}: ${r.next_step || 'next step not set'}`, r.waiting_on])].filter(r => r[0] <= soon).sort((a, b) => a[0].localeCompare(b[0]));
  console.log(`Today ${now}\n\nDue within 14 days`);
  console.log(due.length ? table(['Due', 'What', 'Who'], due.map(r => [r[0] < now ? `${r[0]} (late)` : r[0], r[1], r[2]])) : 'Nothing.');
  const days = r => Math.round((Date.parse(now) - Date.parse(r.last_contact)) / 864e5);
  const quiet = live.filter(r => r.waiting_on === 'them' && L.isDate(r.last_contact) && days(r) >= 5);
  if (quiet.length) console.log(`\nNo reply yet\n${table(['Vendor', 'Days'], quiet.map(r => [r.name, days(r)]))}`);
  const ours = live.filter(r => r.waiting_on === 'us');
  if (ours.length) console.log(`\nWaiting on you\n${table(['Vendor', 'Status', 'Next step'], ours.map(r => [r.name, r.status, r.next_step]))}`);
  console.log(`\nVendors: ${L.STATUSES.map(s => [s, v.filter(r => r.status === s).length]).filter(x => x[1]).map(x => `${x[1]} ${x[0]}`).join(', ') || 'none yet'}`);
  const by = {};
  for (const b of L.readTable(dir, 'budget.csv', L.BUDGET_COLUMNS).rows) { const t = by[b.currency || '?'] ??= { budget: 0, committed: 0, paid: 0 }; for (const k in t) t[k] += Number(b[k]) || 0; }
  for (const [c, t] of Object.entries(by)) console.log(`Budget: ${money(t.budget, c)} planned, ${money(t.committed, c)} committed, ${money(t.paid, c)} paid${t.committed > t.budget ? ' (over budget)' : ''}`);
}

try {
  const [cmd, ...rest] = process.argv.slice(2), args = parseArgs(rest), commands = { check, add, set, compare, quote, status };
  if (cmd === 'init') init(args);
  else if (Object.hasOwn(commands, cmd ?? '')) commands[cmd](L.dataDir(args.flags.dir), args);
  else { console.log(HELP); if (cmd && cmd !== 'help') process.exitCode = 1; }
} catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
