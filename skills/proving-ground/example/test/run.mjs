// Runs the tests, the longest first, on as many cores as they are worth, and says where the time went.
//   node test/run.mjs            before every commit: nothing real
//   node test/run.mjs --all      before work is handed in: also the real side of every contract, and the shipped program
//   node test/run.mjs --provider the contracts against the test account of a service on the network, and nothing else
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Fit these to the project.
/** What `--all` takes from the real world. It opens the result, so it has to be true. */
const REAL_IN_ALL = 'Real: the disk, the clock, and the programs themselves in test/smoke.';
/** The processor time the run before a commit may take, about three times what it takes today. Not the clock on the wall: a busy machine stretches that. */
const BUDGET_MS = 1500;

/** One test that takes longer hangs. The tests themselves hold no deadlines. */
const TEST_HANGS_MS = 20_000;
const RUN_HANGS_MS = 300_000;
/** A shorter run says nothing about an idle machine: it is mostly the start of the processes. */
const IDLE_COUNTS_FROM_MS = 10_000;
const IDLE_MOST = 0.15;
/** Starting a process costs too, so work shorter than this gets none of its own. */
const WORTH_A_PROCESS_MS = 400;

const root = fileURLToPath(new URL('../', import.meta.url));
const all = process.argv.includes('--all');
const provider = process.argv.includes('--provider');
const quick = !all && !provider;
const TIMES = join(tmpdir(), `test-times-${createHash('sha256').update(root).digest('hex').slice(0, 12)}.json`);
const known = (() => { try { return JSON.parse(readFileSync(TIMES, 'utf8')); } catch { return {}; } })();
const found = (...patterns) => globSync(patterns, { cwd: root }).sort();
/** The contracts are the only tests that a run leaves out by name, so they run apart from the others. */
const contracts = { files: found('test/contracts/**/*.test.ts'), args: [provider ? '--test-name-pattern=/^provider /' : `--test-skip-pattern=/^(provider${all ? '' : '|real'}) /`] };
const groups = provider ? [contracts] : [{ files: found('test/behaviour/**/*.test.ts', ...all ? ['test/{smoke,browser}/**/*.test.ts'] : []), args: [] }, contracts];

/** Shares the files of a group out by the time they took last, so that every process ends at about the same moment. */
function shares({ files, args }) {
  const total = files.reduce((sum, file) => sum + (known[file] ?? Infinity), 0);
  const count = Math.max(1, Math.min(availableParallelism(), files.length, Math.ceil(total / WORTH_A_PROCESS_MS)));
  const time = (file) => known[file] ?? WORTH_A_PROCESS_MS;
  const out = Array.from({ length: count }, () => ({ ms: 0, files: [], args }));
  for (const file of files.toSorted((a, b) => time(b) - time(a))) {
    const least = out.reduce((one, other) => other.ms < one.ms ? other : one);
    least.files.push(file);
    least.ms += time(file);
  }
  return out.filter((share) => share.files.length);
}

const REPORTER = `data:text/javascript,${encodeURIComponent(`export default async function* (events) {
  for await (const { type, data } of events) if (type === 'test:pass' || type === 'test:fail') { const skipped = data.skip !== undefined || data.todo !== undefined; if (skipped || data.nesting === 0) yield JSON.stringify({ ok: type === 'test:pass', skipped, name: data.name, file: data.file, ms: data.details.duration_ms, why: data.details.error?.cause?.stack ?? data.details.error?.message }) + '\\n'; }
  const { user, system } = process.cpuUsage();
  yield JSON.stringify({ busy: (user + system) / 1000 }) + '\\n';
}`)}`;

function runShare(share) {
  const child = spawn(process.execPath, ['--test', '--test-isolation=none', '--test-force-exit', `--test-timeout=${TEST_HANGS_MS}`, `--test-reporter=${REPORTER}`, ...share.args, ...share.files], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], timeout: RUN_HANGS_MS, killSignal: 'SIGKILL' });
  let [out, bad] = ['', ''];
  child.stdout.setEncoding('utf8').on('data', (part) => { out += part; });
  child.stderr.setEncoding('utf8').on('data', (part) => { bad += part; });
  return new Promise((resolve) => { child.once('close', (code, signal) => {
    const lines = out.split('\n').flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
    resolve({ files: share.files, code: code ?? signal, bad, tests: lines.filter((line) => 'name' in line), busy: lines.find((line) => 'busy' in line)?.busy ?? 0 });
  }); });
}

const began = performance.now();
const done = await Promise.all(groups.flatMap(shares).map(runShare));
const wall = performance.now() - began;
const told = done.flatMap((share) => share.tests);
const tests = told.filter((one) => !one.skipped);
const skipped = told.filter((one) => one.skipped);
const failed = tests.filter((one) => !one.ok);
const broken = done.filter((share) => share.code !== 0 && share.tests.every((one) => one.ok || one.skipped));
const busy = done.reduce((sum, share) => sum + share.busy, 0);
const idle = Math.max(0, 1 - busy / (wall * Math.min(availableParallelism(), groups.flatMap(({ files }) => files).length)));
const seconds = (ms) => `${(ms / 1000).toFixed(2)} s`;
/** Node names no file for a test file that does not load. */
const relative = (file = 'a file that does not load') => file.replace(root, '');

const perFile = {};
for (const { file, ms } of tests) perFile[relative(file)] = (perFile[relative(file)] ?? 0) + ms;
try { writeFileSync(TIMES, JSON.stringify({ ...known, ...perFile })); } catch (error) { console.log(`the times are not kept for the next run: ${error.message}`); }
const perPart = {};
for (const [file, ms] of Object.entries(perFile)) { const part = file.split('/')[1]; perPart[part] = (perPart[part] ?? 0) + ms; }

console.log(provider ? 'Real: the test accounts of the services on the network.' : all ? REAL_IN_ALL : 'Real: nothing.');
for (const one of failed) console.log(`FAILED ${one.name}\n  ${relative(one.file)}\n  ${one.why ?? ''}`);
for (const { code, files, bad } of broken) console.log(`FAILED to run ${files.join(', ')}: ended with ${code}\n${bad}`);
for (const one of skipped) console.log(`SKIPPED ${one.name}\n  ${relative(one.file)}`);
console.log(`${tests.length} tests, ${failed.length} failed, ${skipped.length} skipped, ${seconds(wall)}, ${seconds(busy)} of processor time${quick ? '' : ' without the programs they started'}, ${done.length} processes`);
console.log(`parts: ${Object.entries(perPart).map(([part, ms]) => `${part} ${seconds(ms)}`).join(', ')}`);
console.log(`longest: ${tests.toSorted((a, b) => b.ms - a.ms).slice(0, 3).map(({ name, ms }) => `${seconds(ms)} ${name}`).join(' · ')}`);
// A test that starts programs hides their time from this one, so only the run before a commit is judged by it.
const long = quick && wall > IDLE_COUNTS_FROM_MS;
if (long) console.log(`idle: ${Math.round(idle * 100)}%`);
const faults = [
  tests.length === 0 && 'no test ran',
  quick && busy > BUDGET_MS && `the tests took ${seconds(busy)} of processor time and may take ${seconds(BUDGET_MS)}; make the longest faster`,
  long && idle > IDLE_MOST && 'the machine stood idle too long; look at the last process to end, then at what waits',
].filter(Boolean);
for (const fault of faults) console.log(`FAULT ${fault}`);
process.exitCode = failed.length || broken.length || faults.length ? 1 : 0;
