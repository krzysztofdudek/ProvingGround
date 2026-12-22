import assert from 'node:assert/strict';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { memoryStore } from '../../../sim/ports/shed/store.ts';
import { fileStore } from '../../../src/shed/adapters/store/file.ts';
import type { Loan } from '../../../src/shed/domain/shed.ts';
import type { Store } from '../../../src/shed/ports/store.ts';

const loan = (person: string): Loan => ({ tool: 'Drill', person, from: '2031-03-10T09:00:00.000Z', due: '2031-03-17T09:00:00.000Z' });

function contract(side: string, make: (t: TestContext) => Promise<Store>) {
  test(`${side} store: gives back what it was given, in order`, async (t) => {
    const store = await make(t);
    await store.addTool('Drill');
    await store.addTool('Saw');
    await store.addLoan(loan('Iga'));
    assert.deepEqual(await store.read(), { tools: ['Drill', 'Saw'], loans: [loan('Iga')] });
  });
  test(`${side} store: of two loans of one tool that arrive together, one is added`, async (t) => {
    const store = await make(t);
    await store.addTool('Drill');
    assert.deepEqual((await Promise.all([store.addLoan(loan('Iga')), store.addLoan(loan('Olek'))])).sort(), ['added', 'tool-is-out']);
    assert.equal((await store.read()).loans.length, 1);
  });
  test(`${side} store: a tool goes out and comes back twice, and each loan keeps its own day`, async (t) => {
    const store = await make(t);
    const [first, second] = ['2031-03-12T09:00:00.000Z', '2031-03-15T09:00:00.000Z'];
    await store.addTool('Drill');
    await store.addLoan(loan('Iga'));
    await store.closeLoan('Drill', first);
    assert.equal(await store.addLoan(loan('Olek')), 'added');
    await store.closeLoan('Drill', second);
    assert.deepEqual((await store.read()).loans, [{ ...loan('Iga'), back: first }, { ...loan('Olek'), back: second }]);
  });
}

contract('simulated', async () => memoryStore());
async function folderFor(t: TestContext) {
  const folder = await mkdtemp(join(tmpdir(), 'tool-shed-'));
  t.after(() => rm(folder, { recursive: true }));
  return folder;
}
contract('real', async (t) => fileStore(await folderFor(t)));

test('real store: opens the file that version 0.1.0 saved', async (t) => {
  const folder = await folderFor(t);
  await copyFile(new URL('../../saved-worlds/0.1.0.json', import.meta.url), join(folder, 'shed.json'));
  const { tools, loans } = await fileStore(folder).read();
  assert.ok(tools.includes('Ladder'));
  assert.ok(loans.some(({ person, back }) => person === 'Iga' && !back));
});
