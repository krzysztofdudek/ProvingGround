import assert from 'node:assert/strict';
import { appendFile, copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { finished } from '../driver/program.ts';

/** A project of a few lines with the tools of this one. */
async function project(t: TestContext, files: Record<string, string>, given: Record<string, string> = {}) {
  const place = await mkdtemp(join(tmpdir(), 'tools-'));
  t.after(() => rm(place, { recursive: true }));
  const tools = new URL('../', import.meta.url);
  for (const [path, text] of Object.entries({ 'package.json': '{ "type": "module" }', 'scratch/.keep': '', ...files })) {
    await mkdir(dirname(join(place, path)), { recursive: true });
    await writeFile(join(place, path), text);
  }
  for (const name of await readdir(tools)) if (name.endsWith('.mjs') && name !== 'planted-faults.mjs') await copyFile(new URL(name, tools), join(place, 'test', name));
  return { place, run: (tool: string, ...args: string[]) => finished(place, join(place, 'scratch'), given, `test/${tool}`, ...args) };
}
const testOf = (name: string, imports: string, body: string) => `import assert from 'node:assert/strict';\nimport test from 'node:test';\n${imports}\ntest('${name}', () => { ${body} });\n`;

test('a caught fault is planted again when something it rests on changed, and a gap every time', async (t) => {
  const { place, run } = await project(t, {
    'src/most.ts': 'export const most = 3;\n',
    'src/price.ts': "import { most } from './most.ts';\nexport const priceOf = (days: number) => Math.min(days, most);\n",
    'src/words.txt': 'late',
    'src/other.ts': 'export const twice = (n: number) => 2 * n;\n',
    'test/behaviour/price.test.ts': testOf('a price has a limit', "import { priceOf } from '../../src/price.ts';", 'assert.equal(priceOf(9), 3);'),
    'test/behaviour/words.test.ts': testOf('the words are read', "import { readFileSync } from 'node:fs';\nimport { twice } from '../../src/other.ts';", "assert.equal(readFileSync('src/words.txt', 'utf8').trim(), 'late'); assert.equal(twice(1), 2);"),
    'test/behaviour/other.test.ts': testOf('twice is twice', "import { twice } from '../../src/other.ts';", 'assert.equal(twice(2), 4);'),
    'test/smoke/programs.test.ts': testOf('git is asked', "import { execFileSync } from 'node:child_process';\nimport { twice } from '../../src/other.ts';", "execFileSync('git', ['--version']); assert.equal(twice(3), 6);"),
    'test/planted-faults.mjs': `const doubled = { at: 'src/other.ts', swap: ['2 * n', '3 * n'] };
export const APPLICATION = [
  { what: 'rests on a helper of a helper', at: 'src/price.ts', swap: ['Math.min(days, most)', 'days'], tests: ['test/behaviour/price.test.ts'], by: 'a price' },
  { what: 'rests on a file that is read', ...doubled, tests: ['test/behaviour/words.test.ts'], by: 'the words' },
  { what: 'rests on neither', ...doubled, tests: ['test/behaviour/other.test.ts'], by: 'twice is' },
  { what: 'starts a program nobody can see into', ...doubled, tests: ['test/smoke/programs.test.ts'], by: 'git is' },
  { what: 'nobody notices', at: 'src/other.ts', swap: ['2 * n', 'n * 2'], tests: ['test/behaviour/other.test.ts'], by: 'twice is' },
];\n`,
  });
  const planted = async () => { const { said, code } = await run('planted.mjs'); return { code, planted: [...said.matchAll(/^  (caught|GAP) +(.+?)(?:  \(|$)/gm)].map((one) => `${one[1]}: ${one[2]}`).sort() }; };
  const again = ['GAP: nobody notices', 'caught: rests on a file that is read', 'caught: rests on a helper of a helper', 'caught: starts a program nobody can see into'];
  assert.deepEqual(await planted(), { code: 3, planted: [...again, 'caught: rests on neither'].sort() });
  await appendFile(join(place, 'src/most.ts'), '\n');
  await appendFile(join(place, 'src/words.txt'), '\n');
  assert.deepEqual(await planted(), { code: 3, planted: again });
});

test('a caught fault is kept for another command too, when no shell hides what it starts', async (t) => {
  const given = { LIMIT: '3', OTHER: 'nobody named it', NODE_OPTIONS: '--no-deprecation' };
  const { place, run } = await project(t, {
    'src/most.ts': 'export const most = 3;\n',
    'src/price.ts': "import { most } from './most.ts';\nexport const priceOf = (days: number) => Math.min(days, most);\n",
    'test/price.test.ts': testOf('a price has a limit', "import { execFileSync } from 'node:child_process';\nimport { priceOf } from '../src/price.ts';", "execFileSync('git', ['--version']); assert.ok(process.env.LIMIT && !process.env.OTHER && !process.env.NODE_OPTIONS?.includes('deprecation')); assert.equal(priceOf(9), 3);"),
    'test/setup.mjs': '',
    'test/planted-faults.mjs': `export const READS_NOTHING = { git: 'asked for its version alone' };
export const ENVIRONMENT = ['LIMIT'];
export const APPLICATION = [{ what: 'no limit', at: 'src/price.ts', swap: ['Math.min(days, most)', 'days'], tests: ['test/price.test.ts'] }];\n`,
  }, given);
  const planted = async (command: string) => { const { said } = await run('planted.mjs', '--tests', command); return [/ caught, (\d planted now)/.exec(said)?.[1], .../because (.+)/.exec(said)?.slice(1) ?? []].join(', '); };
  const [plain, behindAShell] = ['node --test {files}', 'true && node --test {files}'];
  assert.equal(await planted(plain), '1 planted now');
  assert.equal(await planted(plain), '0 planted now');
  assert.match(await planted(behindAShell), /^1 planted now, a shell/);
  assert.match(await planted('node --test --test-global-setup=./test/setup.mjs {files}'), /^1 planted now, nobody sees what --test-global-setup/);
  await appendFile(join(place, 'src/most.ts'), '\n');
  assert.equal(await planted(plain), '1 planted now');
  given.LIMIT = '4';
  assert.equal(await planted(plain), '1 planted now');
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
