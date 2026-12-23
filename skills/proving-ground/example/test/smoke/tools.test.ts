import assert from 'node:assert/strict';
import { appendFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { git, project, testOf } from '../driver/project.ts';

test('the whole set is planted once for the same files, a gap every time, and with --since only what changed', async (t) => {
  const fault = (what: string, at: string, swap: string[], by?: string) => JSON.stringify({ what, at, swap, by, tests: [`test/behaviour/${at.slice(4)}`.replace('.ts', '.test.ts')] });
  const [limit, twice] = [fault('no limit', 'src/price.ts', ['Math.min(days, 3)', 'days'], 'a price'), fault('three times', 'src/twice.ts', ['2 * n', '3 * n'])];
  const list = (...faults: string[]) => `export const APPLICATION = [${faults.join(', ')}];\n`;
  const { place, run } = await project(t, {
    '.gitignore': 'scratch/\n',
    'src/price.ts': 'export const priceOf = (days: number) => Math.min(days, 3);\n',
    'src/twice.ts': 'export const twice = (n: number) => 2 * n;\n',
    'test/behaviour/price.test.ts': testOf('a price has a limit', "import { priceOf } from '../../src/price.ts';", 'assert.equal(priceOf(9), 3);'),
    'test/behaviour/twice.test.ts': testOf('twice is twice', "import { twice } from '../../src/twice.ts';", 'assert.equal(twice(2), 4);'),
    'test/planted-faults.mjs': list(limit, twice, fault('nobody notices', 'src/twice.ts', ['2 * n', 'n * 2'])),
  });
  const planted = async (...args: string[]) => { const { said, code } = await run('planted.mjs', ...args); return [code, ...[...said.matchAll(/^  (caught|GAP) +(.+?)(?:  \(|$)/gm)].map((one) => `${one[1]}: ${one[2]}`).sort()]; };
  git(place, 'init', '-q');
  const gap = [3, 'GAP: nobody notices', 'caught: no limit', 'caught: three times'];
  assert.deepEqual(await planted(), gap);
  assert.deepEqual(await planted(), gap);
  await writeFile(join(place, 'test/planted-faults.mjs'), list(limit, twice));
  assert.deepEqual(await planted(), [0, 'caught: no limit', 'caught: three times']);
  assert.deepEqual(await planted(), [0]);
  git(place, 'add', '.');
  git(place, 'commit', '-qm', 'All');
  await appendFile(join(place, 'src/price.ts'), '\n');
  assert.deepEqual(await planted('--since', 'HEAD'), [0, 'caught: no limit']);
  assert.deepEqual(await planted(), [0, 'caught: no limit', 'caught: three times']);
});

test('what failed the last time runs first, and the rest once it is green', async (t) => {
  const { place, run } = await project(t, {
    'sim/real-only.ts': 'export const ALWAYS_REAL = { bars: {} };\n',
    'test/behaviour/mended.test.ts': testOf('is mended', "import { existsSync } from 'node:fs';", "assert.ok(existsSync('mended'));"),
    'test/behaviour/fine.test.ts': testOf('is fine', '', 'assert.ok(true);'),
  });
  const report = async () => /^REPORT (.*? skipped(, \d+ files not run)?)/m.exec((await run('run.mjs')).said)?.[1];
  assert.equal(await report(), 'Real: bars in every world. 2 tests, 1 failed, 0 skipped');
  assert.equal(await report(), 'Real: bars in every world. 1 tests, 1 failed, 0 skipped, 1 files not run');
  await writeFile(join(place, 'mended'), '');
  assert.equal(await report(), 'Real: bars in every world. 2 tests, 0 failed, 0 skipped');
});

test('a command that starts more programs than it may fails, and says which', async (t) => {
  const { run } = await project(t, { 'two.mjs': "import { spawnSync } from 'node:child_process';\nspawnSync(process.execPath, ['-e', '0']); spawnSync(process.execPath, ['-e', '0']);", 'one.test.mjs': '', 'other.test.mjs': '' });
  const [allowed, more] = await Promise.all(['2', '1'].map((most) => run('watch.mjs', '--most', most, process.execPath, 'two.mjs')));
  assert.deepEqual([allowed.code, more.code], [0, 1]);
  assert.match(more.said, /started: 2, and 1 are allowed\n  2 × node/);
  const runner = await run('watch.mjs', '--most', '1', process.execPath, '--test', 'one.test.mjs', 'other.test.mjs');
  assert.match(runner.said, /started: 2, and 1 are allowed\n  2 × node, for a test file/);
});
