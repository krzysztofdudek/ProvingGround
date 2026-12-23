import assert from 'node:assert/strict';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import test from 'node:test';
import { git, project } from '../driver/project.ts';

test('a command that was proved runs again only when something in the fingerprint has changed', async (t) => {
  const { place, run, given } = await project(t, {
    'work.mjs': "import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'; appendFileSync('scratch/runs', '1'); if (process.argv[2] === 'writes') writeFileSync('src/two.ts', 'written'); process.exitCode = Number(readFileSync('code', 'utf8'));",
    code: '0', 'src/one.ts': 'one', 'src/two.ts': 'two', 'notes.md': '', 'yarn.lock': 'one 1.0', '.gitignore': 'scratch/\nyarn.lock\n', 'scratch/runs': '',
  });
  const file = (path: string, text: string) => () => writeFile(join(place, path), text);
  let command = [process.execPath, 'work.mjs'];
  const said = async (...args: string[]) => (await run('proved.mjs', '--without', '*.md', ...args, '--', ...command)).said;
  const ran = async (...args: string[]) => { const runs = async () => (await readFile(join(place, 'scratch/runs'), 'utf8')).length; const before = await runs(); await said(...args); return await runs() > before; };
  assert.deepEqual([await ran(), await ran()], [true, true], 'git does not know the folder');
  git(place, 'init', '-q');
  git(place, 'add', 'src/one.ts', 'work.mjs', 'code', '.gitignore');
  await file('code', '3')();
  assert.deepEqual([await ran(), await ran()], [true, true], 'it failed');
  await file('code', '0')();
  assert.deepEqual([await ran(), await ran(), await ran('--again')], [true, false, true]);
  await file('notes.md', 'more')();
  await file('scratch/build.js', '')();
  assert.equal(await ran(), false, 'a file that git ignores, and one that cannot matter');
  const changes: Record<string, () => unknown> = {
    'a file': file('src/one.ts', 'other'),
    'a file that git does not know yet': file('src/two.ts', 'other'),
    'one more file': file('src/three.ts', ''),
    'a file that is gone': () => rm(join(place, 'src/one.ts')),
    'the lock file, though git ignores it': file('yarn.lock', 'one 1.1'),
    'the command': () => { command = [...command, 'more']; },
  };
  // Windows starts no script by its first line.
  if (process.platform !== 'win32') changes['the version of Lawcheck'] = async () => {
    await writeFile(join(place, 'scratch/lawcheck'), '#!/bin/sh\necho 99\n', { mode: 0o755 });
    given.PATH = `${join(place, 'scratch')}${delimiter}${process.env.PATH}`;
  };
  for (const [what, change] of Object.entries(changes)) {
    await change();
    assert.equal(await ran(), true, what);
  }
  command = [process.execPath, 'work.mjs', 'writes'];
  assert.match(await said(), /^Not remembered.*changed while it ran/m);
});
