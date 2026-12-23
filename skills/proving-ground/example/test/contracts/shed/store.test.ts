import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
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
    assert.equal(await store.closeLoan(loan('Iga'), first), 'closed');
    assert.equal(await store.addLoan(loan('Olek')), 'added');
    assert.equal(await store.closeLoan(loan('Olek'), second), 'closed');
    assert.deepEqual((await store.read()).loans, [{ ...loan('Iga'), back: first }, { ...loan('Olek'), back: second }]);
  });
  test(`${side} store: a loan that has ended is not ended again, and the next one stays open`, async (t) => {
    const store = await make(t);
    await store.addTool('Drill');
    await store.addLoan(loan('Iga'));
    await store.closeLoan(loan('Iga'), '2031-03-12T09:00:00.000Z');
    await store.addLoan(loan('Olek'));
    assert.equal(await store.closeLoan(loan('Iga'), '2031-03-13T09:00:00.000Z'), 'already-back');
    assert.deepEqual((await store.read()).loans.at(-1), loan('Olek'));
  });
  test(`${side} store: a tool that is added twice at the same moment is there once`, async (t) => {
    const store = await make(t);
    await Promise.all([store.addTool('Drill'), store.addTool('Drill')]);
    assert.deepEqual((await store.read()).tools, ['Drill']);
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

test('real store: a damaged file is a fault, and nothing is written over it', async (t) => {
  const folder = await folderFor(t);
  const file = join(folder, 'shed.json');
  await writeFile(file, '{"tools":["Drill"');
  await assert.rejects(fileStore(folder).read());
  await assert.rejects(fileStore(folder).addTool('Saw'));
  assert.equal(await readFile(file, 'utf8'), '{"tools":["Drill"');
});

test('real store: a write that cannot be finished leaves what was saved', async (t) => {
  const folder = await folderFor(t);
  const store = fileStore(folder);
  await store.addTool('Drill');
  await mkdir(join(folder, 'shed.json.new'));
  await assert.rejects(store.addTool('Saw'));
  assert.deepEqual((await store.read()).tools, ['Drill']);
});
