// Loaded into every Node program of a run, also into those that the tests start and that these start in turn. It writes down
// each program that is started, each file that is read and each way out that nobody can follow, one JSON line at a time, in
// the file that WATCHED names. What it does not know it calls `unsure`: a list below names what is known, and never the rest.
//   test/run.mjs   counts the programs: their number falls when a test runs the project's program inside itself, whatever that starts
//   test/kept.mjs  rests the answer of a planted fault on the files, or keeps no answer
//   node test/watch.mjs [--most <n>] <command>   for any other command: prints which programs it starts and how often, to find out
//                                   why a suite is slow. With --most it fails when there are more
import child, { spawnSync } from 'node:child_process';
import fs, { appendFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import modules, { registerHooks, syncBuiltinESMExports } from 'node:module';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import threads, { isMainThread, threadId } from 'node:worker_threads';

/** The modules of Node that reach nothing outside the program, or only through what is watched here. */
const MODULES = new Set('assert assert/strict async_hooks buffer child_process cluster console constants crypto diagnostics_channel domain events fs fs/promises http http2 https module net os path path/posix path/win32 perf_hooks process punycode querystring readline readline/promises stream stream/consumers stream/promises stream/web string_decoder sys test test/reporters timers timers/promises tls tty url util util/types v8 vm worker_threads zlib'.split(' '));
/** The functions of `fs`, without the ending Sync: those that read what stands at the path they are given, and those that only write or go on with an open file. */
const READS = new Set('access copyFile createReadStream exists link lstat open openAsBlob opendir readFile readdir readlink realpath rename stat'.split(' '));
const WRITES = new Set('appendFile chmod chown close createWriteStream fchmod fchown fdatasync fstat fsync ftruncate futimes lchmod lchown lutimes mkdir mkdtemp mkdtempDisposable read readv rm rmdir symlink truncate unlink unwatchFile utimes write writeFile writev _toUnixTimestamp'.split(' '));
/** The options of Node that read nothing which is not watched, those among them that its test runner hands to every process of a test. */
const OPTIONS = new RegExp(`^(--(${[
  'test(?!-rerun)[\\w-]*', 'import', 'input-type', 'conditions', 'eval', 'print', 'no-warnings', 'no-deprecation', 'enable-source-maps', 'expose-gc', 'max-old-space-size', 'experimental-(strip-types|transform-types|vm-modules|test-[\\w-]+)',
  'inspect-p(ort|ublish-uid)', 'stack-trace-limit', 'report-signal', 'secure-heap(-min)?', '(heap|cpu)-prof-interval', 'heapsnapshot-near-heap-limit', 'v8-pool-size', 'trace-event-file-pattern', 'watch-kill-signal', 'tls-cipher-list', 'experimental-addon-modules', 'use-largepages', 'max-http-header-size', 'node-snapshot', 'network-family-autoselection-attempt-timeout',
].join('|')})|-[eCp]|-pe)(=|$)`);

/** What a program needs in its environment to be watched. */
export const watchedBy = (file, options = process.env.NODE_OPTIONS ?? '') => ({ WATCHED: file, NODE_OPTIONS: `${options.replaceAll(LOADS, '')} ${LOADS}`.trim() });
const LOADS = `--import=${import.meta.url}`;
export const linesOf = (text) => text.split('\n').flatMap((line) => { try { return [JSON.parse(line)]; } catch { /* the last line of a program that was cut */ return []; } });

/** The programs this process itself started, with the moment. */
export const starts = [];

function watch(file) {
  const said = new Set();
  const say = (what) => { const line = JSON.stringify(what); if ('started' in what || !said.has(line)) { said.add(line); appendFileSync(file, `${line}\n`); } };
  const unsure = (what) => say({ unsure: what });
  const own = isMainThread ? process.pid : `${process.pid}.${threadId}`;
  say({ watched: own, parent: process.ppid, node: process.version });

  const begin = (what, pid, one) => { starts.push({ at: performance.now(), one }); say({ started: what, pid }); };
  const { spawn } = child.ChildProcess.prototype;
  child.ChildProcess.prototype.spawn = function (...all) { const out = spawn.apply(this, all); begin(this.spawnargs.join(' '), this.pid, this); return out; };
  // These two never say which process it was, so nobody can tell whether it was watched.
  for (const name of ['execFileSync', 'execSync']) { const real = child[name]; child[name] = (...all) => { begin([all[0], ...Array.isArray(all[1]) ? all[1] : []].join(' ')); return real(...all); }; }
  const real = child.spawnSync;
  child.spawnSync = (...all) => { const out = real(...all); begin([...all.at(-1)?.shell ? ['sh -c'] : [], all[0], ...Array.isArray(all[1]) ? all[1] : []].join(' '), out.pid); return out; };
  threads.Worker = class Worker extends threads.Worker { constructor(...all) { super(...all); say({ thread: `${process.pid}.${this.threadId}` }); } };

  const [realOf, namesIn] = [realpathSync.native, readdirSync];
  const noted = new Set();
  const note = (path) => {
    if (noted.has(path)) return;
    noted.add(path);
    say({ read: path });
    // A link leads out of a scratch folder and into the project.
    try { note(realOf(path)); } catch { /* there is nothing at that path, and that is noted too */ }
  };
  const copied = new Set();
  /** The system copies a folder at once, and no file in it is read by its name. */
  const noteAll = (path) => {
    note(path);
    let names;
    try { if (copied.has(realOf(path))) return; copied.add(realOf(path)); names = namesIn(path); } catch { /* it is a file, or nothing */ return; }
    for (const name of names) noteAll(join(path, name));
  };
  const pathOf = (path) => path instanceof URL ? fileURLToPath(path) : typeof path === 'string' || Buffer.isBuffer(path) ? resolve(String(path)) : undefined;
  const watching = (name) => {
    if (READS.has(name)) return ([path]) => pathOf(path) === undefined ? typeof path !== 'number' && unsure(`fs.${name} with a path that is no text`) : note(pathOf(path));
    if (name === 'cp') return ([path]) => pathOf(path) === undefined ? unsure('fs.cp with a path that is no text') : noteAll(pathOf(path));
    if (name === 'glob') return ([patterns, options]) => [patterns].flat().some((one) => typeof one !== 'string' || isAbsolute(one) || /\.\.|node_modules|\.git\b/.test(one)) ? unsure('fs.glob outside its folder') : note(pathOf(options?.cwd ?? '.'));
    return () => unsure(`fs.${name}`);
  };
  for (const home of [fs, fs.promises]) for (const [name, reads] of Object.entries(home)) {
    const plain = name.replace(/Sync$/, '');
    if (typeof reads !== 'function' || /^[A-Z]/.test(name) || WRITES.has(plain)) continue;
    const look = watching(plain);
    const looking = (it) => Object.defineProperties(function (...all) { look(all); return it.apply(this, all); }, Object.getOwnPropertyDescriptors(it));
    home[name] = looking(reads);
    if (reads.native) home[name].native = looking(reads.native);
  }

  const loads = (name) => { if (!MODULES.has(name.replace(/^node:/, ''))) unsure(`the module ${name}`); };
  registerHooks({
    resolve: (name, context, next) => {
      // A name without its ending finds the first file that fits, so it rests on which files there are.
      if (/^\.{0,2}(\/|$)/.test(name) && !extname(name) && context.parentURL?.startsWith('file:')) note(dirname(resolve(dirname(fileURLToPath(context.parentURL)), name)));
      try { return next(name, context); } catch (error) { unsure(`the module ${name}, which is not there`); throw error; }
    },
    load: (url, context, next) => {
      if (url.startsWith('file:')) note(fileURLToPath(url));
      else if (url.startsWith('node:')) loads(url);
      const loaded = next(url, context);
      // The test runner of Node reads these by itself.
      if (loaded.source?.includes?.('fileSnapshot') || loaded.source?.includes?.('setResolveSnapshotPath')) unsure('a kept picture of the test runner in a place of its own');
      return loaded;
    },
  });
  const around = (home, name, look) => { const was = home[name]; if (was) home[name] = function (...all) { look.apply(this, all); return was.apply(this, all); }; };
  around(process, 'getBuiltinModule', loads);
  around(process, 'loadEnvFile', (path = '.env') => note(pathOf(path)));
  for (const name of ['dlopen', 'execve', 'binding', '_linkedBinding']) around(process, name, () => unsure(name === 'dlopen' ? 'an add-on that is no JavaScript' : `process.${name}`));
  for (const name of ['register', 'findPackageJSON']) around(modules, name, () => unsure(`module.${name}`));

  // A service that this run started itself is a part of it. Any other can answer something else tomorrow.
  around(net.Server.prototype, 'listen', function () { this.once('listening', () => { const at = this.address(); say({ opened: String(at?.port ?? at) }); }); });
  around(net.Socket.prototype, 'connect', (first, host) => {
    const to = Array.isArray(first) ? first[0] : first !== null && typeof first === 'object' ? first : Number.isNaN(Number(first)) ? { path: first } : { port: first, host: typeof host === 'string' ? host : undefined };
    say({ asked: to.path ?? (/^(localhost|127\.[\d.]+|::1|0\.0\.0\.0|)$/.test(to.host ?? '') ? String(to.port) : `${to.host}:${to.port}`) });
  });

  const options = [...process.execArgv, ...(process.env.NODE_OPTIONS ?? '').replaceAll(LOADS, '').split(' ')];
  options.forEach((option, at) => {
    const [, kept] = /^--env-file(?:-if-exists)?(?:=(.*))?$/.exec(option) ?? [];
    if (option.startsWith('--env-file')) note(resolve(kept ?? options[at + 1]));
    else if (option.startsWith('-') && !OPTIONS.test(option)) unsure(`node ${option}`);
  });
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
    const [program, first = ''] = [started.split(' ')[0], started.split(' ').slice(1).find((one) => !one.startsWith('-'))];
    add(`${basename(program)} ${first.replace(join(process.cwd(), '/'), '').slice(-60)}`.trim());
  }
  // The test runner of Node loads nothing before it starts a process for each file, so only these say that they were started.
  const seen = new Set(lines.flatMap(({ watched }) => watched ?? []));
  const said = new Set([self, ...lines.flatMap(({ pid }) => pid ?? [])]);
  for (const { watched, parent } of lines) if (typeof watched === 'number' && !said.has(watched) && !seen.has(parent)) add('node, for a test file or from a shell');
  const all = [...many].toSorted((one, other) => other[1] - one[1]);
  const count = all.reduce((sum, [, times]) => sum + times, 0);
  console.log(`\nREPORT programs that Node programs of this command started: ${count}${count > most ? `, and ${most} are allowed` : ''}${all.slice(0, 8).map(([name, times]) => `\n  ${times} × ${name}`).join('')}`);
  rmSync(place, { recursive: true });
  process.exitCode = status || Number(count > most);
} else if (process.env.WATCHED) watch(process.env.WATCHED);
