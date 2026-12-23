// Runs a command, unless it has already ended with 0 over the same files. It is for what costs much and ends with 0 only when all
// is well, such as a program that plants faults:
//   node test/proved.mjs -- <command>
//   … --without '*.md'    leaves out files that cannot matter, in the patterns of git; it may stand more than once
//   … --again             runs it anyway
// It remembers one fingerprint for the whole run: every file that git knows, the new ones that it does not ignore, the lock file,
// the command, and the versions of Node and Lawcheck. The machine, the environment, the date, and what git ignores or does not
// know are not in it. It needs git and none of the files beside it.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const said = (folder, command, ...args) => { const { status, stdout } = spawnSync(command, args, { cwd: folder, encoding: 'utf8', maxBuffer: Infinity }); return status === 0 ? stdout : undefined; };
const LOCK = /\block(b|\.json|\.yaml)?$/;

function filesIn(folder, without = []) {
  const known = said(folder, 'git', 'ls-files', '-coz', '--exclude-standard', '--', '.', ...without.map((one) => `:(exclude)${one}`)) ?? '';
  return [...new Set([...known.split('\0').filter(Boolean), ...known && readdirSync(folder).filter((name) => LOCK.test(name))])].sort();
}
function stateOf(path) {
  const there = lstatSync(path, { throwIfNoEntry: false });
  if (!there) return 'nothing';
  if (there.isSymbolicLink()) return `link to ${readlinkSync(path)}`;
  // A repository inside this one.
  if (there.isDirectory()) return filesIn(path).map((name) => [name, stateOf(join(path, name))]);
  return `${there.mode & 0o111 ? 'program' : 'file'} ${createHash('sha256').update(readFileSync(path)).digest('hex')}`;
}

/** When this command ended well over the files that `folder` holds now, if it did; and `keep`, which remembers that it has, or says why not. */
export function proofOf(command, { folder, without }) {
  const versions = [process.version, said(folder, 'lawcheck', '--version')];
  const home = said(folder, 'git', 'rev-parse', '--path-format=absolute', '--git-common-dir')?.trim();
  const now = () => { const files = filesIn(folder, without); return files.length ? createHash('sha256').update(JSON.stringify([command, without, versions, files.map((path) => [path, stateOf(join(folder, path))])])).digest('hex') : undefined; };
  const before = now();
  if (!home || !before) return { keep: () => 'git knows no file here' };
  const kept = join(home, 'proved.jsonl');
  const lines = existsSync(kept) ? readFileSync(kept, 'utf8').split('\n') : [];
  return {
    ...lines.filter((line) => line.includes(before)).map((line) => JSON.parse(line)).at(-1),
    keep(report) {
      if (now() !== before) return 'a file changed while it ran';
      appendFileSync(kept, `${JSON.stringify({ print: before, when: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, report })}\n`);
    },
  };
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--');
  const [own, command] = at < 0 ? [[], []] : [process.argv.slice(2, at), process.argv.slice(at + 1)];
  if (!command.length) throw new Error('give it a command: node proved.mjs -- <command>');
  const top = said('.', 'git', 'rev-parse', '--show-toplevel')?.trim() ?? process.cwd();
  // Where it runs is a part of the command.
  const proof = proofOf([realpathSync('.').slice(realpathSync(top).length), ...command], { folder: top, without: own.filter((one, index) => own[index - 1] === '--without') });
  if (proof.when && !own.includes('--again')) console.log(`REPORT proved on ${proof.when}, and every file that matters is as it was then, so nothing has run now: ${command.join(' ')}`);
  else {
    const { status, error } = spawnSync(command[0], command.slice(1), { stdio: 'inherit', shell: process.platform === 'win32' });
    if (error) throw error;
    const why = status === 0 ? proof.keep() : 'it did not end with 0';
    if (why) console.log(`Not remembered, so it runs again the next time: ${why}`);
    process.exitCode = status ?? 1;
  }
}
