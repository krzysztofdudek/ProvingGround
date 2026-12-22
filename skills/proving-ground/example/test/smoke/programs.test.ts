import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { type TestContext } from 'node:test';

/** Starts a program and gives its address and what it said, as soon as it says where it is open. */
async function started(t: TestContext, ...args: string[]) {
  const program = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  const ended = once(program, 'close');
  t.after(async () => { program.kill(); await ended; });
  let [said, bad] = ['', ''];
  program.stderr.setEncoding('utf8').on('data', (part: string) => { bad += part; });
  return await new Promise<{ address: string; said: string }>((resolve, reject) => {
    program.stdout.setEncoding('utf8').on('data', (part: string) => {
      said += part;
      const address = /open at (\S+)\n/.exec(said)?.[1];
      if (address) resolve({ address, said });
    });
    void ended.then(() => reject(new Error(`${args[0]} ended before it was open: ${bad}`)));
  });
}
const send = async (address: string, form: Record<string, string>) => (await fetch(address, { method: 'POST', body: new URLSearchParams(form) })).text();

test('the program that ships starts, answers, and refuses a tool it does not have', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'tool-shed-'));
  t.after(() => rm(folder, { recursive: true }));
  await mkdir(join(folder, 'spool'));
  const { address } = await started(t, 'src/main.ts', join(folder, 'data'), join(folder, 'spool'), '0');
  assert.match(await (await fetch(address)).text(), /Tool shed/);
  assert.match(await send(`${address}/lend`, { tool: 'Ladder', person: 'Iga', days: '3' }), /no such tool/);
});

test('the demo says what is simulated, lends a tool and moves its day', async (t) => {
  const { address, said } = await started(t, 'sim/main.ts', 'clickers', '1', 'nothing', '0');
  t.after(() => rm(dirname(/journal in (.+)/.exec(said)?.[1] ?? ''), { recursive: true }));
  assert.match(said, /^Real: nothing\. Simulated: clock, store, printer\./);
  const lent = await send(`${address}/lend`, { tool: 'Drill', person: 'Olek', days: '1' });
  assert.match(lent, /This is a demo/);
  assert.match(lent, /Printed since the start: Drill: Olek/);
  assert.doesNotMatch(lent, /Olek has it, late/);
  await send(`${address}/world`, { time: '1' });
  assert.match(await send(`${address}/world`, { time: '1' }), /Olek has it, late/);
});
