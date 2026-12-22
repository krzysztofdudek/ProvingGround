import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { paperPrinter } from '../../../sim/ports/shed/printer.ts';
import { spoolPrinter } from '../../../src/shed/adapters/printer/spool.ts';
import type { Printer } from '../../../src/shed/ports/printer.ts';

type Made = { printer: Printer; labels(): Promise<string[]> };

function contract(side: string, make: (t: TestContext, away: boolean) => Promise<Made>) {
  test(`${side} printer: every label comes out as it was given`, async (t) => {
    const { printer, labels } = await make(t, false);
    assert.equal(await printer.print('Drill: Iga/Mira'), 'printed');
    assert.equal(await printer.print('Saw: Olek'), 'printed');
    assert.deepEqual((await labels()).sort(), ['Drill: Iga/Mira', 'Saw: Olek']);
  });
  test(`${side} printer: two labels that say the same are two labels`, async (t) => {
    const { printer, labels } = await make(t, false);
    await Promise.all([printer.print('Drill: Iga'), printer.print('Drill: Iga')]);
    assert.deepEqual(await labels(), ['Drill: Iga', 'Drill: Iga']);
  });
  test(`${side} printer: one that is not there says so, and nothing comes out`, async (t) => {
    const { printer, labels } = await make(t, true);
    assert.equal(await printer.print('Drill: Iga'), 'away');
    assert.deepEqual(await labels(), []);
  });
}

contract('simulated', async (_t, away) => {
  const printer = paperPrinter();
  printer.away = away;
  return { printer, labels: async () => [...printer.labels] };
});
contract('real', async (t, away) => {
  const folder = await mkdtemp(join(tmpdir(), 'tool-shed-'));
  t.after(() => rm(folder, { recursive: true }));
  return {
    printer: spoolPrinter(away ? join(folder, 'missing') : folder),
    labels: async () => Promise.all((await readdir(folder)).map((name) => readFile(join(folder, name), 'utf8'))),
  };
});
