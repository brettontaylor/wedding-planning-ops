#!/usr/bin/env node
// Checks every tracked and new file, and commit history, for private details.
// Terms come from private-terms.txt in your wedding folder, one per line. That file never belongs in this repo.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO, dataDir } from './lib.mjs';

const git = (...a) => execFileSync('git', a, { cwd: REPO, encoding: 'utf8', maxBuffer: 2 ** 28 });
let terms = [];
const ci = process.argv.includes('--ci');
if (!ci) {
  const file = path.join(dataDir(), 'private-terms.txt');
  if (!fs.existsSync(file)) { console.error(`Create ${file} first: one private name, email, venue or price per line.`); process.exit(1); }
  terms = fs.readFileSync(file, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  if (!terms.length) { console.error(`${file} is empty`); process.exit(1); }
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = terms.map(t => new RegExp(`(?<![\\p{L}\\p{N}])${esc(t)}(?![\\p{L}\\p{N}])`, 'iu'));
const email = /[A-Za-z0-9][\w.+-]*@[\w-]+(\.[\w-]+)+/g, okEmail = /@(example\.(com|org|net)|users\.noreply\.github\.com)$|^noreply@/i;
const found = [];
const scan = (where, text) => {
  words.forEach((w, i) => { if (w.test(text)) found.push(`${where}: private term #${i + 1}`); });
  for (const [m] of text.matchAll(email)) if (!okEmail.test(m)) found.push(`${where}: an email address`);
};
const personal = /(^|\/)(couple\.json|private-terms\.txt|guests?\b.*\.csv|vendors\.csv|budget\.csv|tasks\.csv)$|(^|\/)(scores|quotes|drafts|reports)\//i;
for (const f of new Set(git('ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean))) {
  if (personal.test(f) && !/^(examples|templates)\//.test(f)) found.push(`${f}: looks like a personal file`);
  const p = path.join(REPO, f);
  if (fs.existsSync(p)) scan(f, `${f}\n${fs.readFileSync(p, 'utf8')}`);
}
let log = '';
try { log = git('log', '--all', '-p', '--format=%H%n%an <%ae>%n%cn <%ce>%n%B'); } catch { /* no commits yet */ }
scan('commit history', log);
if (found.length) { console.error([...new Set(found)].join('\n')); process.exit(1); }
console.log(`Clean: ${terms.length} private terms checked${ci ? ' (CI checks file names and emails only)' : ''}.`);
