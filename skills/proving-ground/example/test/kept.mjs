// Which planted faults need not be planted again. The answer to a fault is the same for as long as everything it rests on is
// the same: the fault, what plants and judges it, and all that its run could reach. A caught fault is kept with a fingerprint
// of that. The default is not to keep: where one thing is not certain, the answer is dropped, the fault runs again the next
// time, and the run says why.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { basename, dirname, isAbsolute, join, posix, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { filesOf } from './places.mjs';

export const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

/**
 * What stands at a path of the project: the bytes of a file and whether it may be run, the names in a folder, or nothing. With
 * `files` it says of the project itself what a copy with only these files says: no run has seen a build or a setting that git ignores.
 */
export function stateIn(folder, files) {
  const known = new Map();
  const look = (path) => {
    if (files && !/(^|\/)node_modules(\/|$)/.test(path) && !files.some((one) => path === one || path.startsWith(`${one}/`))) {
      const below = files.filter((one) => (!path || one.startsWith(`${path}/`)) && !/(^|\/)(node_modules|\.git|\.local)\//.test(one));
      return below.length ? hash(below.sort().join('\n')) : 'nothing';
    }
    const link = lstatSync(join(folder, path), { throwIfNoEntry: false })?.isSymbolicLink() ? `link to ${readlinkSync(join(folder, path))} ` : '';
    const there = statSync(join(folder, path), { throwIfNoEntry: false });
    if (!there) return `${link}nothing`;
    return `${link}${there.isDirectory() ? hash(filesOf(folder, path).sort().join('\n')) : `${hash(readFileSync(join(folder, path)))}${there.mode & 0o111 ? ' runs' : ''}`}`;
  };
  return (path) => { if (!known.has(path)) known.set(path, look(path)); return known.get(path); };
}
export const printOf = (fault, paths, stateOf, by) => hash(JSON.stringify([fault, by, paths.map((path) => [path, stateOf(path)])]));

/** The files that plant and judge the faults. The list of the faults is not one: each fault brings its own words. */
const TOOLS = ['kept', 'places', 'planted', 'reporter', 'run', 'watch'].map((name) => `${basename(dirname(import.meta.filename))}/${name}.mjs`);
export const isTool = (path) => TOOLS.includes(path);
const everything = (files) => ['', ...files];

/**
 * What a fault of the application rests on, from what test/watch.mjs wrote down in its run: `rest`, or why that is `unsure`.
 * `folder` is the copy it ran in, `scratch` where the run kept its own files, `harmless` the list READS_NOTHING.
 */
export function testsRestOn({ at = '', tests = [] }, lines, { folder, root, scratch, files, harmless = {} }) {
  if (!lines?.length) return { unsure: 'nobody wrote down what the run read' };
  const all = (key) => lines.flatMap((line) => line[key] ?? []);
  const [watched, opened] = [new Set(all('watched')), new Set(all('opened'))];
  const said = ({ started }) => `${started.replace(/^\S*[\\/]/, '').replace(/^(\S+)\.exe\b/i, '$1')} `;
  // A shell can turn into Node and keep its number, so a watched process says nothing about what started it.
  const hidden = lines.find((line) => 'started' in line && !(watched.has(line.pid) && /^node /.test(said(line))) && !Object.entries(harmless).some(([name, why]) => why?.trim() && said(line).startsWith(`${name} `)));
  const unsure = all('unsure')[0]
    ?? (hidden && `nobody sees what "${said(hidden).trim().slice(0, 60)}" reads; READS_NOTHING names the harmless ones`)
    ?? all('thread').filter((one) => !watched.has(one)).map(() => 'a thread that was not watched')[0]
    ?? all('node').filter((one) => one !== process.version).map((one) => `another Node, ${one}`)[0]
    ?? all('asked').filter((one) => !opened.has(one)).map((one) => `a service that the run did not start, at ${one}`)[0];
  if (unsure) return { unsure };

  const within = (place, path) => { const below = relative(place, path); return below === '..' || below.startsWith(`..${sep}`) || isAbsolute(below) ? undefined : below.split(sep).join('/'); };
  const read = new Set();
  for (const path of all('read')) {
    if (within(scratch, path) !== undefined) continue;
    // An installed package is only linked into the copy, so it is read at its real place.
    const own = within(folder, path) ?? within(root, path);
    if (own === undefined) return { unsure: `it read ${path}, outside the project` };
    read.add(own);
    // Node looks into these by itself, to find a file and to know its kind.
    for (let up = posix.dirname(own); ; up = posix.dirname(up)) { read.add(posix.join(up, 'package.json')); if (up === '.') break; }
  }
  const always = files.filter((path) => isTool(path) || /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/.test(path) || lstatSync(join(root, path), { throwIfNoEntry: false })?.isSymbolicLink());
  // The whole suite asks the law as well, and with a fault in a tool nobody knows what it did not write down.
  return { rest: [...new Set([...!tests.length || isTool(at) ? everything(files) : [], ...always, 'package.json', at, ...tests, ...tests.map((test) => `${test}.snapshot`), ...read])].sort() };
}

const RULES = '.lawcheck/rules/';
/** What each rule and each of its helpers imports, as Node finds it; empty when one of them does not load. */
export async function importsOf(folder, files) {
  const found = new Map();
  const own = (url) => url?.startsWith('file:') ? relative(folder, fileURLToPath(url)).split(sep).join('/') : url;
  const hooks = registerHooks({
    load: (url, context, next) => { if (!found.has(own(url))) found.set(own(url), []); return next(url, context); },
    resolve: (name, context, next) => { const to = next(name, context); found.get(own(context.parentURL))?.push(own(to.url)); return to; },
  });
  try { for (const path of files.filter((one) => one.startsWith(RULES) && one.endsWith('.mjs'))) await import(pathToFileURL(join(folder, path))); return found; } catch { return new Map(); } finally { hooks.deregister(); }
}
/** Ways to reach a file that no import shows. A word in a comment counts too: then the fault rests on everything. */
const REACHES = /\b(import|require)\s*\(|(?<!['"`])\b(process|global|globalThis|fetch|WebSocket)\b(?!['"`])/;
/** Findings of Lawcheck itself that rest on the law, on one file of JavaScript or TypeScript, on which files there are and on how names are resolved. */
const OF_LAWCHECK = ['forbidden-use', 'untyped-file'];
/** What a fault of the law rests on. A rule sees one file and, through `repo` and `uses()`, which others there are. Everything, where that is not certain: a rule for a model, a finding nobody named, another language. */
export function lawRestsOn({ at, seen = at, files: written = {}, by }, files, textOf, imports) {
  const reached = new Set();
  const follow = (path) => {
    if (reached.has(path)) return true;
    if (!imports.has(path) || !files.includes(path) || REACHES.test(textOf(path))) return false;
    reached.add(path);
    return imports.get(path).every(follow);
  };
  const rule = `${RULES}${by}.mjs`;
  const known = files.includes(rule) ? follow(rule) : OF_LAWCHECK.includes(by);
  if (!known || !/\.[cm]?[jt]sx?$/.test(seen)) return everything(files);
  const alone = reached.size > 0 && ![...reached].some((path) => /\brepo\b|\.uses\b|\buses\s*[,}(]/.test(textOf(path)));
  return [...new Set([...alone ? [] : ['', ...files.filter((path) => path.endsWith('.json'))], ...reached, ...files.filter((path) => path.startsWith('.lawcheck/') && !path.startsWith(RULES)), ...files.filter(isTool), at, seen, ...Object.keys(written)])].filter((path) => path !== undefined).sort();
}
