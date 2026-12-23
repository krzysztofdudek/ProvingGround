// Plants one fault at a time in a copy of the project and says whether it was caught. The faults: planted-faults.mjs.
//   node test/planted.mjs --since <commit>    while you build: the faults planted in what changed since, or noticed by it
//   node test/planted.mjs                     once for a batch of finished changes. When all were caught, it is remembered, and
//                                             nothing is planted again over the same files (proved.mjs)
//   node test/planted.mjs --again             before a release: all of them, whatever is remembered
//   node test/planted.mjs --from <file>       a list from somebody who knows neither the tests nor the law, written like
//                                             planted-faults.mjs
//   … <part of a path>                        only the faults planted there
//   … --law                                   only those of the law, where test/run.mjs does not run the tests
//   … --tests '<command>'                     only those of the application, against another way to run the tests: a faster
//                                             suite must catch what the slow one caught. {files} in the command becomes the
//                                             files a fault names. Any red counts here, so the suite has to be steady first
//   … --jobs <n>                              in so many copies at once; half the cores when nothing is said
// It ends with 0 when every fault was caught, with 3 when it found a gap, and with 1 when it could not judge.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { filesOf, holding, lostIn } from './places.mjs';
import { proofOf } from './proved.mjs';

if (process.env.NODE_TEST_CONTEXT) throw new Error('a test runner took this program for a test; keep it in a folder that the runner does not search, such as tools/');

/** A fault can make the code run for ever. It is cut after this many times the untouched run, and that counts as caught. */
const CUT_AFTER = 5;
const CUT_LEAST_MS = 20_000;

const RUNNER = `${basename(import.meta.dirname)}/run.mjs`;
const root = fileURLToPath(new URL('../', import.meta.url));
const given = process.argv.slice(2);
const valueOf = (name) => { const at = given.indexOf(name); return at < 0 ? undefined : given.splice(at, 2)[1]; };
const jobs = Number(valueOf('--jobs')) || Math.max(1, Math.floor(availableParallelism() / 2));
const asked = given.filter((one) => one !== '--again');
const [other, since, from] = ['--tests', '--since', '--from'].map(valueOf);
const [lawOnly, again] = [given.includes('--law'), given.includes('--again')];
const where = given.find((one) => !one.startsWith('--')) ?? '';
const mine = existsSync(new URL('planted-faults.mjs', import.meta.url)) ? await import('./planted-faults.mjs') : {};
const { APPLICATION: named = [], LAW = [] } = from ? await import(pathToFileURL(resolve(from))) : mine;
/** Only the law has clean cases. A fault of the application that names no test is caught by whatever goes red. */
const APPLICATION = named.map((fault) => ({ by: '', ...fault }));
/** With `--since` or `--from` the answer rests on more than these files. */
const proof = since === undefined && !from ? proofOf(['planted.mjs', ...asked], { folder: root, without: mine.CANNOT_MATTER }) : undefined;
if (proof?.when && !again) {
  console.log(`REPORT planted faults: none planted now, because every file that matters is as it was on ${proof.when}, when it was ${proof.report}`);
  process.exit(0);
}

const copies = [];
const running = new Set();
/** Ends what a run started, too. */
const end = (child) => { running.delete(child); try { process.kill(process.platform === 'win32' ? child.pid : -child.pid, 'SIGKILL'); } catch { /* it has ended */ } };
process.on('exit', () => { running.forEach(end); for (const copy of copies) rmSync(copy, { recursive: true, force: true }); });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));

function run(command, args, cwd, { shell = false, limit } = {}) {
  const TMPDIR = join(cwd, '..', 'tmp');
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, shell, detached: process.platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, LAWCHECK_BASE: '', PLANTED: 'yes', TMPDIR, TMP: TMPDIR, TEMP: TMPDIR } });
    running.add(child);
    let [out, bad, cut] = ['', '', false];
    const timer = limit && setTimeout(() => { cut = true; end(child); }, limit);
    child.stdout.setEncoding('utf8').on('data', (part) => { out += part; });
    child.stderr.setEncoding('utf8').on('data', (part) => { bad += part; });
    child.once('error', (error) => reject(error.code === 'ENOENT' ? new Error(`${command} is not installed`) : error));
    child.once('close', (code) => { clearTimeout(timer); end(child); resolve({ code, out, bad, cut }); });
  });
}

const gitPaths = (...args) => { const { status, stdout } = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: Infinity }); return status === 0 ? stdout.split('\0').filter(Boolean) : undefined; };
/** What git knows and does not ignore; every file, where git does not know the project. Installed packages are only linked. */
const listed = (gitPaths('ls-files', '-coz', '--exclude-standard') ?? []).filter((path) => lstatSync(join(root, path), { throwIfNoEntry: false }));
const FILES = listed.length ? listed : filesOf(root);
const PACKAGES = [...new Set(FILES.flatMap((path) => { const out = []; for (let up = dirname(path); ; up = dirname(up)) { out.push(join(up, 'node_modules')); if (up === '.') return out; } }))].filter((path) => existsSync(join(root, path)));

async function copy() {
  const place = mkdtempSync(join(tmpdir(), 'planted-'));
  copies.push(place);
  const folder = join(place, 'project');
  mkdirSync(join(place, 'tmp'));
  mkdirSync(folder);
  for (const path of FILES) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    if (lstatSync(join(root, path)).isSymbolicLink()) symlinkSync(readlinkSync(join(root, path)), join(folder, path));
    else copyFileSync(join(root, path), join(folder, path));
  }
  for (const path of PACKAGES) symlinkSync(join(root, path), join(folder, path));
  await run('git', ['init', '-q'], folder);
  return folder;
}

/** Plants a fault and gives what takes it out again. */
function plant(folder, { at, add, swap, drop, files = {}, rename, within }) {
  const before = new Map();
  const read = (path) => existsSync(join(folder, path)) ? readFileSync(join(folder, path), 'utf8') : undefined;
  const write = (path, text) => {
    if (!before.has(path)) before.set(path, read(path));
    if (text === undefined) return rmSync(join(folder, path), { force: true });
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  };
  const renamed = rename ? holding(folder, { rename, within }) : [];
  for (const [path, text] of Object.entries(files)) write(path, `${text}\n`);
  if (add) write(at, `${read(at) ?? ''}${add}\n`);
  if (swap) write(at, read(at).replace(swap[0], () => swap[1]));
  if (drop) write(at, undefined);
  for (const path of renamed) write(path, read(path).replace(new RegExp(`\\b${rename[0]}\\b`, 'g'), rename[1]));
  return () => { for (const [path, text] of before) write(path, text); };
}

const findingsOf = (out) => JSON.parse(out).findings.map(({ rule, code: name, file, message }) => ({ name: rule ?? name, file, message, says: `${rule ?? name} ${file}: ${message}` }));
/** What the project itself still breaks, as advice; a fault has to add to it, and a clean case may not. */
let old = [];
async function lawOf(folder, fault, limit) {
  const { by, at, seen = at } = fault ?? {};
  const { code, out, bad, cut } = await run('lawcheck', ['check', ...by === undefined ? ['--full', '--strict'] : [seen], '--json'], folder, { limit });
  if (code !== 0 && code !== 1) return { cut, said: `${out}${bad}` };
  const found = findingsOf(out);
  if (!fault) old = found.map(({ says }) => says);
  const rest = [...old];
  const added = found.filter(({ says }) => { const at = rest.indexOf(says); if (at >= 0) rest.splice(at, 1); return at < 0; });
  return { who: added[0]?.says, caught: added.some(({ name, file }) => (name === by || by === '') && file === seen), quiet: code === 0 && (!fault || added.length === 0), said: found.map(({ says }) => says).join('\n') };
}

/** Without a fault it asks the tests that the `waiting` ones name. Caught by the net that was meant to: the part of the output that opens with FAILED or FAULT names it. */
async function testsOf(folder, fault, limit, waiting) {
  const { by, tests = [] } = fault ?? { tests: waiting.every((one) => one.tests?.length) ? [...new Set(waiting.flatMap((one) => one.tests))] : [] };
  const command = other?.replace('{files}', tests.join(' '));
  const { code, out, bad, cut } = other ? await run(command, [], folder, { shell: true, limit }) : await run(process.execPath, [RUNNER, '--all', ...tests], folder, { limit });
  const named = Boolean(other) || out.split(/^(?=\S)/m).some((part) => /^(FAILED|FAULT) /.test(part) && part.includes(by));
  return { who: /^(?:FAILED|FAULT) (.+)/m.exec(out)?.[1], caught: cut || (code !== 0 && named), quiet: code === 0, cut, said: `asked: ${tests.join(', ') || 'every test'}\n${out}${bad}` };
}

const began = performance.now();
const total = { caught: 0, gaps: 0, unjudged: 0, cut: 0 };
/** Tries the project as it is, then every fault, in a few copies that are mended after each. */
async function trial(title, faults, judge) {
  if (!faults.length) return;
  const [first, ...rest] = await Promise.all(Array.from({ length: Math.min(faults.length, jobs) }, copy));
  const started = performance.now();
  const calm = await judge(first, undefined, undefined, faults);
  const limit = Math.max(CUT_LEAST_MS, CUT_AFTER * (performance.now() - started));
  if (!calm.quiet) { total.unjudged += faults.length; console.log(`${title}: red on the project as it is, so no planted fault can prove anything\n${calm.said}`); return; }
  const waiting = [...faults];
  await Promise.all([first, ...rest].map(async (folder) => {
    for (let fault = waiting.shift(); fault; fault = waiting.shift()) {
      const lost = lostIn(folder, fault);
      if (lost) { total.unjudged += 1; console.log(`  LOST   ${fault.what}\n         plants nothing: ${lost}`); continue; }
      const mend = plant(folder, fault);
      const { who, caught, quiet, cut, said } = await judge(folder, fault, limit);
      mend();
      const right = fault.by === undefined ? quiet : caught;
      total[right ? 'caught' : 'gaps'] += 1;
      if (cut) total.cut += 1;
      console.log(`  ${right ? cut ? 'cut   ' : 'caught' : 'GAP   '} ${fault.what}${fault.by && !other ? `  (${fault.by})` : right && who ? `  (${who})` : ''}${cut ? `  still running after ${Math.round(limit / 1000)} s` : ''}`);
      if (!right) console.log(said.split('\n').filter(Boolean).slice(0, 12).join('\n').replace(/^/gm, '         '));
    }
  }));
}

const changed = since === undefined ? undefined : gitPaths('diff', '--name-only', '--relative', '-z', since);
if (since !== undefined && changed === undefined) throw new Error(`git knows no ${since}`);
const touched = new Set(changed === undefined ? [] : [...changed, ...gitPaths('ls-files', '-oz', '--exclude-standard')]);
const touches = ({ at, seen, by, tests = [], files = {}, within = [] }) => since === undefined || [at, seen, `.lawcheck/rules/${by}.mjs`, ...tests, ...Object.keys(files)].some((path) => touched.has(path)) || within.some((top) => [...touched].some((path) => path.startsWith(`${top}/`)));
const here = (faults) => faults.filter((fault) => `${fault.at ?? ''} ${fault.seen ?? ''}`.includes(where) && touches(fault));
const [law, application] = [other ? [] : here(LAW), lawOnly ? [] : here(APPLICATION)];
if (!law.length && !application.length && since === undefined) { total.unjudged += 1; console.log(`no fault is planted in ${where || 'this project'}`); }
await trial('The law', law, lawOf);
await trial(other ? `The tests, run as ${other}` : 'The tests', application, testsOf);
if (total.gaps) console.log('A gap is what this run is for: give it a test or a rule. Do not take the fault away.');
const report = `${total.caught} of ${law.length + application.length} caught, ${total.gaps} gaps${total.unjudged ? `, ${total.unjudged} NOT JUDGED` : ''}, ${((performance.now() - began) / 1000).toFixed(1)} s`;
process.exitCode = total.unjudged ? 1 : total.gaps ? 3 : 0;
if (proof && !process.exitCode) {
  // A fault that was only cut may have been slow.
  const why = total.cut ? `${total.cut} faults were cut before they ended` : proof.keep(report);
  if (why) console.log(`Not remembered, so all are planted again the next time: ${why}`);
}
console.log(`REPORT planted faults: ${report}`);
