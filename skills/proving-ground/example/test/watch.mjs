// Loaded into every Node program of a run, also into those that the tests start and that these start in turn. It writes down
// each program that is started and each file that is read, one JSON line at a time, in the file that WATCHED names.
//   test/run.mjs   counts the programs: their number falls when a test runs the project's program inside itself, whatever that starts
//   test/kept.mjs  rests the answer of a planted fault on the files
//   node test/watch.mjs <command>   for any other command: prints which programs it starts and how often, to find out why a suite is slow
import child, { spawnSync } from 'node:child_process';
import fs, { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** What a program needs in its environment to be watched. */
export const watchedBy = (file) => ({ WATCHED: file, NODE_OPTIONS: `${(process.env.NODE_OPTIONS ?? '').replaceAll(LOADS, '')} ${LOADS}`.trim() });
const LOADS = `--import=${import.meta.url}`;
export const linesOf = (text) => text.split('\n').flatMap((line) => { try { return [JSON.parse(line)]; } catch { /* the last line of a program that was cut */ return []; } });

/** The programs this process itself started, with the moment. */
export const starts = [];

function watch(file) {
  const say = (line) => appendFileSync(file, `${JSON.stringify(line)}\n`);
  say({ watched: process.pid });
  const begin = (what, pid, one) => { starts.push({ at: performance.now(), one }); say({ started: what, pid }); };
  const { spawn } = child.ChildProcess.prototype;
  child.ChildProcess.prototype.spawn = function (...all) { const out = spawn.apply(this, all); begin(this.spawnargs.join(' '), this.pid, this); return out; };
  // These two never say which process it was, so nobody can tell whether it was watched.
  for (const name of ['execFileSync', 'execSync']) { const real = child[name]; child[name] = (...all) => { begin([all[0], ...Array.isArray(all[1]) ? all[1] : []].join(' ')); return real(...all); }; }
  const real = child.spawnSync;
  child.spawnSync = (...all) => { const out = real(...all); begin([all[0], ...Array.isArray(all[1]) ? all[1] : []].join(' '), out.pid); return out; };

  const seen = new Set();
  const note = (path) => { if (!seen.has(path)) { seen.add(path); say({ read: path }); } };
  registerHooks({ load: (url, context, next) => { if (url.startsWith('file:')) note(fileURLToPath(url)); return next(url, context); } });
  for (const home of [fs, fs.promises]) for (const [name, reads] of Object.entries(home)) {
    if (!/^(access|copyFile|cp|createReadStream|exists|glob|l?stat|open|openAsBlob|opendir|read(dir|File|link)|realpath)(Sync)?$/.test(name)) continue;
    const seeing = function (...all) { if (typeof all[0] === 'string' || all[0] instanceof URL) note(all[0] instanceof URL ? fileURLToPath(all[0]) : resolve(all[0])); return reads.apply(this, all); };
    home[name] = Object.defineProperties(seeing, Object.getOwnPropertyDescriptors(reads));
  }
  syncBuiltinESMExports();
}

if (import.meta.main) {
  const place = mkdtempSync(join(tmpdir(), 'watched-'));
  const log = join(place, 'log');
  const { status, error } = spawnSync(process.argv[2] ?? 'true', process.argv.slice(3), { stdio: 'inherit', env: { ...process.env, ...watchedBy(log) } });
  if (error) throw error;
  const many = new Map();
  for (const { started } of linesOf(readFileSync(log, { encoding: 'utf8', flag: 'a+' })).filter((line) => line.started)) {
    const [program, ...rest] = started.split(' ');
    const name = [basename(program), rest.find((one) => !one.startsWith('-'))].filter(Boolean).join(' ').slice(0, 60);
    many.set(name, (many.get(name) ?? 0) + 1);
  }
  const all = [...many].toSorted((one, other) => other[1] - one[1]);
  console.log(`\nREPORT programs that Node programs of this command started: ${all.reduce((sum, [, times]) => sum + times, 0)}${all.slice(0, 8).map(([name, times]) => `\n  ${times} × ${name}`).join('')}`);
  rmSync(place, { recursive: true });
  process.exitCode = status ?? 1;
} else if (process.env.WATCHED) watch(process.env.WATCHED);
