import { spawn } from 'node:child_process';
import { once } from 'node:events';
import type { TestContext } from 'node:test';

/** Starts a program and gives its address and what it said, as soon as it says where it is open. */
export async function started(t: TestContext, ...args: string[]) {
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
export const send = async (address: string, form: Record<string, string>) => (await fetch(address, { method: 'POST', body: new URLSearchParams(form) })).text();

/** Runs a program of a project in `folder` to its end. Nothing of this run is in its environment, only what `given` adds. */
export async function finished(folder: string, scratch: string, args: string[], given: Record<string, string>) {
  const { NODE_OPTIONS, NODE_TEST_CONTEXT, WATCHED, PLANTED, ...env } = process.env;
  const program = spawn(process.execPath, args, { cwd: folder, env: { ...env, HOME: scratch, USERPROFILE: scratch, TMPDIR: scratch, TMP: scratch, TEMP: scratch, ...given }, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  for (const out of [program.stdout, program.stderr]) out.setEncoding('utf8').on('data', (part: string) => { said += part; });
  const [code] = await once(program, 'close') as [number | null];
  return { said, code };
}
