import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO, parseCsv, toCsv, assertSafeDir, isDate, slug } from '../scripts/lib.mjs';
import { scoreOption, rank } from '../scripts/score.mjs';
import { allIn } from '../scripts/quote.mjs';

const example = path.join(REPO, 'examples/rowan-and-imani');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wedding ops '));
const run = (args, env = {}) => spawnSync(process.execPath, [path.join(REPO, 'scripts/ops.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, WEDDING_OPS_DIR: '', ...env } });

test('CSV survives commas, quotes, newlines, CRLF and BOM', () => {
  const rows = [{ a: 'x, y', b: 'say "hi"' }, { a: 'two\nlines', b: '' }];
  assert.deepEqual(parseCsv(toCsv(['a', 'b'], rows)).rows, rows);
  assert.deepEqual(parseCsv('\uFEFFa,b\r\n1,2\r\n').rows, [{ a: '1', b: '2' }]);
  assert.throws(() => parseCsv('a\n"open'));
});
test('dates and ids', () => {
  assert.ok(isDate('2028-02-29')); assert.ok(!isDate('2027-02-29')); assert.ok(!isDate('1/2/27'));
  assert.equal(slug('Château d’Été & Co.'), 'chateau-d-ete-co');
});
test('private folders inside the repo are refused', () => {
  for (const d of ['', 'data', 'my-wedding', 'examples']) assert.throws(() => assertSafeDir(path.join(REPO, d)), /outside this repo/);
  assert.ok(assertSafeDir(example)); assert.ok(assertSafeDir(path.join(REPO, '..', 'my-wedding')));
});
const couple = { partners: [{ name: 'A', weights: { x: 5, y: 1 } }, { name: 'B', weights: { x: 1, y: 5 } }] };
test('each partner is weighted by their own priorities', () => {
  const r = scoreOption(couple, { id: 'v', partners: { A: { x: 5, y: 1 }, B: { x: 5, y: 1 } } });
  assert.ok(Math.abs(r.partners[0].score - 26 / 6) < 1e-9); assert.ok(Math.abs(r.partners[1].score - 10 / 6) < 1e-9);
  assert.ok(Math.abs(r.together - 3) < 1e-9);
});
test('a suggestion never becomes the couple score', () => {
  const r = scoreOption(couple, { id: 'v', evidence: { x: { score: 5 } }, partners: { A: { x: 4 } } });
  assert.equal(r.together, null); assert.equal(r.suggested, 5); assert.ok(r.coverage < 1);
});
test('disagreements and bad scores surface', () => {
  assert.equal(scoreOption(couple, { id: 'v', partners: { A: { x: 5 }, B: { x: 2 } } }).differences.length, 1);
  assert.throws(() => scoreOption(couple, { id: 'v', partners: { A: { x: 9 } } }));
});
test('dealbreakers rank last', () => {
  const r = (id, together, dealbreakers = []) => ({ id, together, suggested: null, dealbreakers });
  assert.deepEqual(rank([r('bad', 5, ['x']), r('ok', 3), r('best', 4)]).map(x => x.id), ['best', 'ok', 'bad']);
});
const base = { currency: 'USD', guests: 10, lines: [{ label: 'Food', amount: 50, per: 'guest' }], minimum_spend: 1000, tax_rate: 0.1, service_rate: 0.2, tip_rate: 0 };
test('all-in cost adds the minimum, tax and service', () => {
  const r = allIn(base);
  assert.equal(r.shortfall, 500); assert.equal(r.total, 1300); assert.equal(r.perGuest, 130); assert.deepEqual(r.open, []);
  assert.equal(allIn(base, 30).shortfall, 0);
});
test('hire outside the minimum does not count toward it', () => {
  assert.equal(allIn({ ...base, lines: [...base.lines, { label: 'Hire', amount: 700, per: 'event', counts_to_minimum: false }] }).subtotal, 1700);
});
test('unstated costs become questions, not zeros', () => {
  const r = allIn({ ...base, tax_rate: null, max_guests: 8, lines: [{ label: 'Band', amount: null, per: 'event' }] });
  assert.equal(r.open.length, 3);
});
test('bad quotes are rejected', () => {
  assert.throws(() => allIn({ ...base, tax_rate: 20 }), /fraction/); assert.throws(() => allIn(base, 0)); assert.throws(() => allIn({ ...base, currency: '' }));
});
test('every command works on the invented couple', () => {
  for (const c of [['check'], ['compare'], ['quote', 'the-glasshouse', '--guests', '90'], ['status']]) {
    const r = run([...c, '--dir', example]); assert.equal(r.status, 0, r.stdout + r.stderr);
  }
  assert.match(run(['compare', '--dir', example]).stdout, /Old Orchard Barn, guest_travel: Rowan 4, Imani 1/);
  assert.match(run(['quote', 'the-glasshouse', '--guests', '90', '--dir', example]).stdout, /Can it hold 90/);
});
test('a new folder: init, add, set, check, and init again keeps edits', () => {
  const dir = tmp(), env = { WEDDING_OPS_CONFIG: path.join(dir, 'pointer.json') }, home = path.join(dir, 'our wedding');
  assert.equal(run(['init', '--dir', home], env).status, 0);
  assert.equal(run(['add', '--name', 'Test, Hall', '--event', 'party'], env).status, 0);
  assert.equal(run(['add', '--name', 'Test, Hall'], env).status, 1);
  assert.equal(run(['set', 'test-hall', '--status', 'contacted', '--waiting-on', 'them', '--last-contact', '2027-01-02'], env).status, 0);
  assert.equal(run(['set', 'test-hall', '--status', 'maybe'], env).status, 1);
  assert.equal(run(['quote', '../../secret'], env).status, 1);
  run(['init', '--dir', home], env);
  assert.match(fs.readFileSync(path.join(home, 'data/vendors.csv'), 'utf8'), /"Test, Hall",venue,party,contacted/);
  assert.equal(run(['check'], env).status, 0);
  fs.rmSync(dir, { recursive: true });
});
test('init inside the repo is refused', () => { assert.equal(run(['init', '--dir', path.join(REPO, 'my-wedding')]).status, 1); assert.ok(!fs.existsSync(path.join(REPO, 'my-wedding'))); });
test('the public checks pass, including commit history', () => {
  const r = spawnSync(process.execPath, [path.join(REPO, 'scripts/privacy-scan.mjs'), '--ci'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
test('init warns inside another git project until the folder is ignored', () => {
  const dir = tmp(), env = { WEDDING_OPS_CONFIG: path.join(dir, 'pointer.json') }, home = path.join(dir, 'plans');
  spawnSync('git', ['init', '-q', dir]);
  assert.match(run(['init', '--dir', home], env).stdout, /Warning: this folder is inside a git project/);
  fs.writeFileSync(path.join(dir, '.gitignore'), 'plans/\n');
  assert.doesNotMatch(run(['init', '--dir', home], env).stdout, /Warning/);
  fs.rmSync(dir, { recursive: true, force: true });
});
