import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { TestContext } from 'node:test';
import { finished } from './program.ts';

/** A project of a few lines with the tools of this one. */
export async function project(t: TestContext, files: Record<string, string>) {
  const place = await mkdtemp(join(tmpdir(), 'tools-'));
  t.after(() => rm(place, { recursive: true }));
  const tools = new URL('../', import.meta.url);
  await mkdir(join(place, 'test'));
  for (const [path, text] of Object.entries({ 'package.json': '{ "type": "module" }', 'scratch/.keep': '', ...files })) {
    await mkdir(dirname(join(place, path)), { recursive: true });
    await writeFile(join(place, path), text);
  }
  for (const name of await readdir(tools)) if (name.endsWith('.mjs') && name !== 'planted-faults.mjs') await copyFile(new URL(name, tools), join(place, 'test', name));
  const given: Record<string, string> = {};
  return { place, given, run: (tool: string, ...args: string[]) => finished(place, join(place, 'scratch'), [`test/${tool}`, ...args], given) };
}
export const testOf = (name: string, imports: string, body: string) => `import assert from 'node:assert/strict';\nimport test from 'node:test';\n${imports}\ntest('${name}', () => { ${body} });\n`;

export const git = (folder: string, ...args: string[]) => { const { status, stderr } = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: folder, encoding: 'utf8' }); assert.equal(status, 0, stderr); };
