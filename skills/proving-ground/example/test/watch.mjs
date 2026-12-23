// Counts the programs that a command starts, with those that these start in turn, as far as Node.js sees them. A test that runs
// the project's code inside itself makes the number smaller, whatever that code starts.
//   node test/watch.mjs <command>              prints which programs it starts and how often: why is a suite slow?
//   node test/watch.mjs --most <n> <command>   fails when there are more
// test/run.mjs loads it into every Node program of a run. Each writes a line for itself and one for each program it starts into
// the file that WATCHED names.
import child, { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainThread } from 'node:worker_threads';

const LOADS = `--import=${import.meta.url}`;
/** What a program needs in its environment to be watched. */
export const watchedBy = (file) => ({ WATCHED: file, NODE_OPTIONS: `${(process.env.NODE_OPTIONS ?? '').replaceAll(LOADS, '')} ${LOADS}`.trim() });
export const linesOf = (text) => text.split('\n').flatMap((line) => { try { return [JSON.parse(line)]; } catch { /* the last line of a program that was cut */ return []; } });

/** The programs this process itself started, with the moment. */
export const starts = [];

function watch(file) {
  const say = (what) => appendFileSync(file, `${JSON.stringify(what)}\n`);
  if (isMainThread) say({ runs: process.pid, parent: process.ppid });
  const begin = (what, pid, one) => { starts.push({ at: performance.now(), one }); say({ started: what, pid }); };
  const { spawn } = child.ChildProcess.prototype;
  child.ChildProcess.prototype.spawn = function (...all) { const out = spawn.apply(this, all); begin(this.spawnargs.join(' '), this.pid, this); return out; };
  const nameOf = ([program, args]) => [program, ...Array.isArray(args) ? args : []].join(' ');
  const real = child.spawnSync;
  child.spawnSync = (...all) => { const out = real(...all); begin(nameOf(all), out.pid); return out; };
  // These two throw when the program fails, and never say which process it was.
  for (const name of ['execFileSync', 'execSync']) { const real = child[name]; child[name] = (...all) => { begin(nameOf(all)); return real(...all); }; }
  syncBuiltinESMExports();
}

// `import.meta.main` came with Node 24.2.
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const place = mkdtempSync(join(tmpdir(), 'watched-'));
  const log = join(place, 'log');
  const given = process.argv.slice(2);
  const most = given[0] === '--most' ? Number(given.splice(0, 2)[1]) : Infinity;
  const { status, error, pid: self } = spawnSync(given[0] ?? 'true', given.slice(1), { stdio: 'inherit', env: { ...process.env, ...watchedBy(log) } });
  if (error) throw error;
  const many = new Map();
  const add = (name) => many.set(name, (many.get(name) ?? 0) + 1);
  const lines = linesOf(readFileSync(log, { encoding: 'utf8', flag: 'a+' }));
  for (const { started } of lines.filter((line) => line.started)) {
    const [program, ...rest] = started.split(' ');
    add(`${basename(program)} ${(rest.find((one) => !one.startsWith('-')) ?? '').replace(join(process.cwd(), '/'), '').slice(-60)}`.trim());
  }
  // The test runner of Node loads nothing before it starts a process for each file, so only these say that they were started.
  const watched = new Set(lines.map(({ runs }) => runs));
  const named = new Set([self, ...lines.map(({ pid }) => pid)]);
  for (const { runs, parent } of lines) if (runs && !named.has(runs) && !watched.has(parent)) add('node, for a test file or from a shell');
  const all = [...many].toSorted((one, other) => other[1] - one[1]);
  const count = all.reduce((sum, [, times]) => sum + times, 0);
  console.log(`\nREPORT programs that Node programs of this command started: ${count}${count > most ? `, and ${most} are allowed` : ''}${all.slice(0, 8).map(([name, times]) => `\n  ${times} × ${name}`).join('')}`);
  rmSync(place, { recursive: true });
  process.exitCode = status || Number(count > most);
} else if (process.env.WATCHED) watch(process.env.WATCHED);
