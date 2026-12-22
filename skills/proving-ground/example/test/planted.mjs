// Plants one fault at a time in a copy of the project and says whether it was caught. The faults: planted-faults.mjs.
//   node test/planted.mjs                      the faults of the law against lawcheck, those of the application against the tests
//   node test/planted.mjs --tests '<command>'  only those of the application, against another way to run the tests:
//                                              a faster suite must catch what the slow one caught
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPLICATION, LAW } from './planted-faults.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const given = process.argv.indexOf('--tests');
const other = given > 0 ? process.argv[given + 1] : undefined;

/** Every file of a folder, without what git, npm and Lawcheck keep for themselves. */
const filesOf = (folder, below = '') => readdirSync(join(folder, below), { withFileTypes: true }).flatMap((one) => {
  const path = join(below, one.name);
  if (['node_modules', '.git', '.local'].includes(one.name)) return [];
  return one.isDirectory() ? filesOf(folder, path) : one.isFile() ? [path] : [];
});

function plant(folder, { at, add, swap, drop, files = {}, rename, within }) {
  const write = (path, text) => { mkdirSync(dirname(join(folder, path)), { recursive: true }); writeFileSync(join(folder, path), text); };
  const read = (path) => existsSync(join(folder, path)) ? readFileSync(join(folder, path), 'utf8') : '';
  for (const [path, text] of Object.entries(files)) write(path, `${text}\n`);
  if (add) write(at, `${read(at)}${add}\n`);
  if (swap) {
    if (!read(at).includes(swap[0])) throw new Error(`${at} no longer holds ${swap[0]}, so this fault plants nothing`);
    write(at, read(at).replace(swap[0], () => swap[1]));
  }
  if (drop) rmSync(join(folder, at));
  if (rename) for (const path of within.flatMap((top) => filesOf(folder, top))) write(path, read(path).replace(new RegExp(`\\b${rename[0]}\\b`, 'g'), rename[1]));
}

/** What a run leaves in the temporary folder goes away with the copy. */
function ran(command, args, cwd, shell = false) {
  const TMPDIR = join(cwd, '..', 'tmp');
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, shell, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, LAWCHECK_BASE: '', TMPDIR, TMP: TMPDIR, TEMP: TMPDIR } });
    let [out, bad] = ['', ''];
    child.stdout.setEncoding('utf8').on('data', (part) => { out += part; });
    child.stderr.setEncoding('utf8').on('data', (part) => { bad += part; });
    child.once('error', (error) => reject(error.code === 'ENOENT' ? new Error(`${command} is not installed`) : error));
    child.once('close', (code) => resolve({ code, out, bad }));
  });
}

/** A planted fault is looked for in the one file it must show in; a clean case has to be clean everywhere. */
async function lawOf(folder, { by, at, seen = at }) {
  await ran('git', ['init', '-q'], folder);
  const { code, out, bad } = await ran('lawcheck', ['check', ...by ? [seen] : ['--full', '--strict'], '--json'], folder);
  if (code !== 0 && code !== 1) return { said: `${out}${bad}` };
  const found = JSON.parse(out).findings.map(({ rule, code: name, file, message }) => ({ name: rule ?? name, file, message }));
  return { caught: found.some(({ name, file }) => name === by && file === seen), quiet: found.length === 0, said: found.map(({ name, file, message }) => `${name} ${file}: ${message}`).join('\n') };
}

async function testsOf(folder, { by }) {
  const { code, out, bad } = other ? await ran(other, [], folder, true) : await ran(process.execPath, ['test/run.mjs', '--all'], folder);
  return { caught: code !== 0 && (Boolean(other) || out.split('\n').some((line) => line.startsWith('FAILED') && line.includes(by))), quiet: code === 0, said: `${out}${bad}` };
}

async function judged(fault, judge) {
  const place = mkdtempSync(join(tmpdir(), 'planted-'));
  const folder = join(place, 'project');
  try {
    mkdirSync(join(place, 'tmp'));
    for (const path of filesOf(root)) { mkdirSync(dirname(join(folder, path)), { recursive: true }); writeFileSync(join(folder, path), readFileSync(join(root, path))); }
    if (existsSync(join(root, 'node_modules'))) symlinkSync(join(root, 'node_modules'), join(folder, 'node_modules'));
    plant(folder, fault);
    return await judge(folder, fault);
  } finally {
    rmSync(place, { recursive: true, force: true });
  }
}

const trials = [
  ...other ? [] : [{ title: 'The law', faults: LAW, judge: lawOf }],
  { title: other ? `The tests, run as ${other}` : 'The tests', faults: APPLICATION, judge: testsOf },
];
const waiting = trials.flatMap(({ faults, judge }) => faults.map((fault) => ({ fault, judge })));
const answers = new Map();
await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, async () => {
  for (let next = waiting.shift(); next; next = waiting.shift()) answers.set(next.fault, await judged(next.fault, next.judge));
}));

for (const { title, faults } of trials) {
  const right = (fault) => fault.by ? answers.get(fault).caught : answers.get(fault).quiet;
  const count = (some) => `${some.filter(right).length} of ${some.length}`;
  console.log(`${title}: ${count(faults.filter(({ by }) => by))} planted faults caught, ${count(faults.filter(({ by }) => !by))} clean ones left alone`);
  for (const fault of faults) {
    console.log(`  ${right(fault) ? 'ok    ' : 'MISSED'} ${fault.what}${fault.by && !other ? `  (${fault.by})` : ''}`);
    if (!right(fault)) { process.exitCode = 1; console.log(answers.get(fault).said.replace(/^/gm, '         ')); }
  }
}
