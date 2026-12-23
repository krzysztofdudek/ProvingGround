// Which planted faults need not be planted again. The answer to a fault is the same for as long as everything it rests on is
// the same: the fault, what plants and judges it, and every file its run read. A caught fault is kept with a fingerprint of
// all that. What nobody can tell is not kept, and then the fault runs.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { basename, isAbsolute, join, posix, relative, sep } from 'node:path';
import { filesOf } from './places.mjs';

/** Nobody sees what a program that is not Node reads, so a fault whose tests start one runs each time. Not for these, as 'git': 'only in repositories that the test makes'. */
const READS_NOTHING = {};

export const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

/** What stands at a path of the project: the bytes of a file, the names in a folder, or nothing. */
export function stateIn(folder) {
  const known = new Map();
  return (path) => {
    if (!known.has(path)) {
      const there = statSync(join(folder, path), { throwIfNoEntry: false });
      known.set(path, !there ? 'nothing' : there.isDirectory() ? hash(filesOf(folder, path).sort().join('\n')) : hash(readFileSync(join(folder, path))));
    }
    return known.get(path);
  };
}
export const printOf = (fault, paths, stateOf, by) => hash(JSON.stringify([fault, by, paths.map((path) => [path, stateOf(path)])]));

/** The files that plant and judge the faults. The list of the faults is not one: each fault brings its own words. */
const isTool = (path) => /^test\/[^/]+\.mjs$/.test(path) && path !== 'test/planted-faults.mjs';

/** What a fault of the application rests on, from what test/watch.mjs wrote down in its run, or nothing when that does not say. `folder` is the copy it ran in, `scratch` where the run kept its own files. */
export function testsRestOn({ at = '', tests = [] }, lines, { folder, root, scratch, files }) {
  const everything = ['', ...files];
  // The whole suite asks the law as well, and a fault in a tool can spoil what was written down.
  if (!tests.length || isTool(at)) return everything;
  if (!lines) return undefined;
  const watched = new Set(lines.flatMap((line) => line.watched ?? []));
  if (lines.some((line) => 'started' in line && !watched.has(line.pid) && !READS_NOTHING[basename(line.started.split(' ')[0])]?.trim())) return undefined;
  const within = (place, path) => { const below = relative(place, path); return below === '..' || below.startsWith(`..${sep}`) || isAbsolute(below) ? undefined : below; };
  const read = [];
  for (const path of lines.flatMap((line) => line.read ?? [])) {
    if (within(scratch, path) !== undefined) continue;
    // An installed package is only linked into the copy, so it is read at its real place.
    const own = within(folder, path) ?? within(root, path);
    if (own === undefined) return undefined;
    read.push(own.split(/[\\/]/).join('/'));
  }
  return [...new Set([...files.filter(isTool), 'package.json', at, ...tests, ...read])].sort();
}

/** What a fault of the law rests on. A rule sees one file and, through `repo` and `uses()`, which others there are. Lawcheck's own codes and a clean case ask for more. */
export function lawRestsOn({ at, seen, files: written = {}, by }, files, textOf) {
  const everything = ['', ...files];
  if (by === undefined) return everything;
  const rules = '.lawcheck/rules/';
  const reached = new Set();
  const follow = (path) => {
    if (reached.has(path)) return true;
    if (!files.includes(path) || /\bfrom 'node:|\bimport\(/.test(textOf(path))) return false;
    reached.add(path);
    return [...textOf(path).matchAll(/\bfrom '(\..+?)'/g)].every(([, name]) => follow(posix.join(posix.dirname(path), name)));
  };
  const own = files.includes(`${rules}${by}.mjs`);
  if (own && !follow(`${rules}${by}.mjs`)) return everything;
  const alone = own && ![...reached].some((path) => /\brepo\b|\.uses\(/.test(textOf(path)));
  return [...new Set([...alone ? [] : [''], ...reached, ...files.filter((path) => path.startsWith('.lawcheck/') && !path.startsWith(rules)), ...files.filter(isTool), at, seen, ...Object.keys(written)])].filter((path) => path !== undefined).sort();
}
