import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const EXAMPLES = path.join(REPO, 'examples');
export const POINTER = process.env.WEDDING_OPS_CONFIG || path.join(os.homedir(), '.wedding-ops.json');
export const STATUSES = ['found', 'shortlisted', 'contacted', 'quoted', 'visited', 'booked', 'declined'];
export const VENDOR_COLUMNS = ['id', 'name', 'type', 'event', 'status', 'place', 'link', 'contact', 'last_contact', 'waiting_on', 'next_step', 'due', 'notes'];
export const TASK_COLUMNS = ['task', 'owner', 'due', 'status', 'notes'];
export const BUDGET_COLUMNS = ['item', 'event', 'budget', 'committed', 'paid', 'due', 'currency', 'notes'];

const real = p => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
export function inside(child, parent) {
  const rel = path.relative(real(parent), real(child));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/** Private files must sit outside this repo. Only the invented examples may sit inside. */
export function assertSafeDir(dir) {
  if (inside(dir, REPO) && !(inside(dir, EXAMPLES) && real(dir) !== real(EXAMPLES)))
    throw new Error(`Refusing to use ${dir}: keep your wedding folder outside this repo so it can never be published.`);
  return path.resolve(dir);
}

export function dataDir(flag) {
  let dir = flag || process.env.WEDDING_OPS_DIR;
  if (!dir && fs.existsSync(POINTER)) dir = readJson(POINTER).dir;
  if (!dir) throw new Error('No wedding folder set. Run: node scripts/ops.mjs init --dir <folder outside this repo>');
  return assertSafeDir(dir);
}

export function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { throw new Error(`Cannot read ${file}: ${e.message}`); }
}
export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

export function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (quoted) throw new Error('CSV has an unclosed quote');
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  const [head = [], ...body] = rows.filter(r => r.some(Boolean));
  return { columns: head, rows: body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']))) };
}
export function toCsv(columns, rows) {
  const q = v => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
  return [columns, ...rows.map(r => columns.map(c => r[c]))].map(r => r.map(q).join(',')).join('\n') + '\n';
}
export function readTable(dir, name, columns) {
  const file = path.join(dir, 'data', name);
  return fs.existsSync(file) ? parseCsv(fs.readFileSync(file, 'utf8')) : { columns, rows: [] };
}
export function writeTable(dir, name, table) {
  const file = path.join(dir, 'data', name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, toCsv(table.columns, table.rows));
}

export function isDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === s;
}
export const slug = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function assertId(id) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || '')) throw new Error(`"${id}" is not a valid id. Use lower-case words joined by hyphens.`);
  return id;
}
export const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
