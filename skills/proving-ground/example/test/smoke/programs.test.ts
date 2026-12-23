import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { send, started } from '../driver/program.ts';

test('the program that ships opens what version 0.1.0 saved, lends a tool with its label and takes it back', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'tool-shed-'));
  t.after(() => rm(folder, { recursive: true }));
  const [data, spool] = [join(folder, 'data'), join(folder, 'spool')];
  await Promise.all([mkdir(data), mkdir(spool)]);
  await copyFile(new URL('../saved-worlds/0.1.0.json', import.meta.url), join(data, 'shed.json'));
  const { address } = await started(t, 'src/main.ts', data, spool, '0');
  assert.match(address, /^http:\/\/127\.0\.0\.1:/);
  assert.match(await send(`${address}/lend`, { tool: 'Drill', person: 'Olek', days: '3' }), /Olek has it, back by/);
  assert.deepEqual(await readdir(spool), ['label 1.txt']);
  assert.match(await send(`${address}/bring-back`, { tool: 'Drill' }), /<b>Drill<\/b> in the shed/);
  assert.match(await send(`${address}/bring-back`, { tool: 'Drill' }), /already come back/);
  assert.match(await send(`${address}/lend`, { tool: 'Boat', person: 'Iga', days: '3' }), /no such tool/);
  await writeFile(join(data, 'shed.json'), '{');
  assert.match(await send(`${address}/lend`, { tool: 'Drill', person: 'Iga', days: '3' }), /Something broke in the shed/);
});

test('the demo lends a tool, shows what was printed and moves its day', async (t) => {
  const { address, said } = await started(t, 'sim/main.ts', 'clickers', '1', 'nothing', '0');
  t.after(() => rm(dirname(/journal in (.+)/.exec(said)?.[1] ?? ''), { recursive: true }));
  assert.match(said, /^Real: nothing\. Simulated: clock, store, printer\./);
  const lent = await send(`${address}/lend`, { tool: 'Drill', person: 'Olek', days: '1' });
  assert.match(lent, /Printed since the start: Drill: Olek/);
  assert.doesNotMatch(lent, /Olek has it, late/);
  await send(`${address}/world`, { time: '1' });
  assert.match(await send(`${address}/world`, { time: '1' }), /Olek has it, late/);
});
