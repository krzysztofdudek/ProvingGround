import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { finished } from '../driver/program.ts';

const tool = (name: string) => import(new URL(`../${name}.mjs`, import.meta.url).href);

/** A folder with these files, and beside it one where a run keeps its own. */
async function project(t: TestContext, files: Record<string, string>) {
  const place = await realpath(await mkdtemp(join(tmpdir(), 'kept-')));
  t.after(() => rm(place, { recursive: true }));
  const [folder, scratch] = [join(place, 'project'), join(place, 'scratch')];
  await mkdir(scratch);
  for (const [path, text] of Object.entries({ 'package.json': '{ "type": "module" }', ...files })) {
    await mkdir(dirname(join(folder, path)), { recursive: true });
    await writeFile(join(folder, path), text);
  }
  return { folder, scratch, files: ['package.json', ...Object.keys(files)] };
}

/** What a program reaches, as it stands in the file of one test: the paths that an answer then rests on, or why it is not kept. */
const REACHED: Record<string, { does: string; args?: string[]; rests?: string[]; unsure?: RegExp }> = {
  'a module, a file and what is found without its ending': { does: "import '../lib/one.js'; import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; readFileSync('data/a.txt'); createRequire(import.meta.url)('../lib/two');", rests: ['lib/one.js', 'data/a.txt', 'lib/two.json', 'lib', 'lib/package.json'] },
  'a folder that is copied': { does: "import { cpSync } from 'node:fs'; cpSync('data', process.env.TMPDIR + '/copy', { recursive: true });", rests: ['data', 'data/a.txt', 'data/deep/b.txt'] },
  'a folder behind a link in the scratch folder': { does: "import { readFileSync, symlinkSync } from 'node:fs'; symlinkSync(process.cwd() + '/data', process.env.TMPDIR + '/link'); readFileSync(process.env.TMPDIR + '/link/a.txt');", rests: ['data/a.txt'] },
  'a file of values for the environment': { does: "process.loadEnvFile('settings.env');", args: ['--env-file=other.env'], rests: ['settings.env', 'other.env'] },
  'its own service': { does: "import net from 'node:net'; const one = net.createServer((to) => to.end()).listen(0, () => net.connect(one.address().port).on('data', () => {}).on('end', () => one.close()));", rests: [] },
  'a database that opens its file by itself': { does: "import { DatabaseSync } from 'node:sqlite'; new DatabaseSync('data/a.db');", unsure: /node:sqlite/ },
  'a module of Node that is got past the import': { does: "process.getBuiltinModule('node:sqlite');", unsure: /node:sqlite/ },
  'a service that something else started': { does: "import net from 'node:net'; net.connect(1).on('error', () => {});", unsure: /did not start, at 1$/ },
  'a program that is not Node': { does: "import { spawnSync } from 'node:child_process'; spawnSync('git', ['--version']);", unsure: /git --version/ },
  'a shell that turns into Node': { does: "import { spawnSync } from 'node:child_process'; spawnSync('sh', ['-c', 'exec node -e 0']);", unsure: /"sh -c exec/ },
  'Node behind a shell': { does: "import { spawnSync } from 'node:child_process'; spawnSync('node -e 0', { shell: true });", unsure: /"sh -c node -e 0"/ },
  'a thread without the watch': { does: "import { Worker } from 'node:worker_threads'; new Worker('1', { eval: true, env: {} });", unsure: /thread/ },
  'a file outside the project': { does: "import { existsSync } from 'node:fs'; existsSync('/nowhere/else');", unsure: /\/nowhere\/else, outside/ },
  'a module that is not there yet': { does: "await import('../lib/later.js').catch(() => {});", unsure: /later\.js, which is not there/ },
  'a function of the disk that is not known': { does: "import { statfsSync } from 'node:fs'; statfsSync('.');", unsure: /fs\.statfs/ },
  'an option of Node that is not known': { does: '', args: ['--require=./lib/first.cjs'], unsure: /--require/ },
};

test('what a run reaches is written down, or its answer is not kept', async (t) => {
  const data = { 'data/a.txt': 'a', 'data/deep/b.txt': 'b', 'data/a.db': '', 'settings.env': 'ONE=1', 'other.env': 'TWO=2', 'lib/one.js': '', 'lib/two.json': '{}', 'lib/first.cjs': '' };
  const { testsRestOn } = await tool('kept');
  const { linesOf, watchedBy } = await tool('watch');
  await Promise.all(Object.entries(REACHED).map(async ([what, { does, args = [], rests, unsure }]) => {
    const { folder, scratch, files } = await project(t, { ...data, 'test/one.mjs': does });
    const log = join(scratch, '..', 'log');
    const { code, said } = await finished(folder, scratch, watchedBy(log), ...args, 'test/one.mjs');
    assert.equal(code, 0, `${what}: ${said}`);
    const answer = testsRestOn({ at: 'lib/one.js', tests: ['test/one.mjs'] }, linesOf(await readFile(log, 'utf8')), { folder, root: folder, scratch, files });
    if (unsure) assert.match(answer.unsure ?? '', unsure, what);
    else assert.deepEqual({ unsure: answer.unsure, missing: rests?.filter((path) => !answer.rest.includes(path)) }, { unsure: undefined, missing: [] }, what);
  }));
});

test('a command that starts more programs than it may fails, and says which', async (t) => {
  const { folder, scratch } = await project(t, { 'test/watch.mjs': await readFile(join(import.meta.dirname, '../watch.mjs'), 'utf8'), 'two.mjs': "import { spawnSync } from 'node:child_process';\nspawnSync(process.execPath, ['-e', '0']); spawnSync(process.execPath, ['-e', '0']);", 'one.test.mjs': '', 'other.test.mjs': '' });
  const [allowed, more] = await Promise.all(['2', '1'].map((most) => finished(folder, scratch, {}, 'test/watch.mjs', '--most', most, process.execPath, 'two.mjs')));
  assert.deepEqual([allowed.code, more.code], [0, 1]);
  assert.match(more.said, /started: 2, and 1 are allowed\n  2 × node/);
  const runner = await finished(folder, scratch, {}, 'test/watch.mjs', '--most', '1', process.execPath, '--test', 'one.test.mjs', 'other.test.mjs');
  assert.match(runner.said, /started: 2, and 1 are allowed\n  2 × node, for a test file/);
});

test('a fault of the law rests on its rule and all that the rule imports, or on everything', async (t) => {
  const rules = '.lawcheck/rules';
  const { folder, files } = await project(t, {
    'src/a.ts': '', 'src/b.ts': '', '.lawcheck/law.yaml': '',
    [`${rules}/one.mjs`]: 'import { far } from "./lib/near.mjs";\nexport const check = far;\n',
    [`${rules}/lib/near.mjs`]: "export {\n  far,\n} from './far.mjs';\n",
    [`${rules}/lib/far.mjs`]: 'export const far = () => [];\n',
    [`${rules}/reads.mjs`]: "import { readFileSync } from 'node:fs';\nexport const check = () => readFileSync('src/b.ts');\n",
    [`${rules}/late.mjs`]: "export const check = async () => (await import('./lib/far.mjs')).far();\n",
    [`${rules}/asks a model.md`]: 'Is it kind?\n',
  });
  await symlink('b.ts', join(folder, 'src/c.ts'));
  const { importsOf, lawRestsOn, stateIn } = await tool('kept');
  const texts = Object.fromEntries(await Promise.all(files.map(async (path) => [path, await readFile(join(folder, path), 'utf8')])));
  const imports = await importsOf(folder, files);
  const restOf = (by: string | undefined, at = 'src/a.ts') => lawRestsOn({ at, by }, files, (path: string) => texts[path], imports) as string[];
  const everything = ['', ...files];
  const near = restOf('one');
  assert.deepEqual([`${rules}/one.mjs`, `${rules}/lib/near.mjs`, `${rules}/lib/far.mjs`, '.lawcheck/law.yaml', 'src/a.ts'].filter((path) => !near.includes(path)), []);
  assert.ok(!near.includes('src/b.ts') && !near.includes(''));
  for (const by of ['reads', 'late', 'asks a model', '', undefined]) assert.deepEqual(restOf(by), everything, `by ${by}`);
  assert.deepEqual(restOf('one', 'src/a.py'), everything);
  const state = stateIn(folder);
  assert.notEqual(state('src/c.ts'), state('src/b.ts'));
});

test('what git ignores is no part of a fingerprint, because no copy has it', async (t) => {
  const { folder, files } = await project(t, { 'src/a.ts': '', 'src/deep/b.ts': '' });
  const { stateIn } = await tool('kept');
  const paths = ['', 'src', 'src/a.ts', 'dist', 'dist/a.js', 'package.json'];
  const copy = paths.map(stateIn(folder));
  await mkdir(join(folder, 'dist'));
  await writeFile(join(folder, 'dist/a.js'), '');
  assert.deepEqual(paths.map(stateIn(folder, files)), copy);
  assert.notEqual(stateIn(folder, [...files, 'dist/a.js'])(''), copy[0]);
});
