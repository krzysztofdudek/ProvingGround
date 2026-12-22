import assert from 'node:assert/strict';
import test from 'node:test';
import { madeUpDays } from '../../../sim/days.ts';
import { openWorld, play, type Move } from '../../../sim/world.ts';
import { quietStreet } from '../../../sim/worlds/quiet-street.ts';
import saved from '../../saved-worlds/0.1.0.json' with { type: 'json' };

test('a description, a seed and a first day always make the same world', async () => {
  const [one, same, other] = await Promise.all([1, 1, 2].map(async (seed) => (await openWorld({ description: quietStreet, seed })).state()));
  assert.deepEqual(one, same);
  assert.notDeepEqual(one, other);
});

test('every planted fact of the world is on the screen', async () => {
  const world = await openWorld({ description: quietStreet });
  const screen = (await world.app.board()).rows.map(({ says }) => says).join('\n');
  for (const { board } of quietStreet.planted) assert.match(screen, board);
});

test('a journal played in a fresh world gives the same answers and the same state', async () => {
  const journal: Move[] = [
    { hold: 'printer' }, { as: 'Iga', lend: 'Drill', days: 3 }, { as: 'Olek', lend: 'Drill', days: 2 }, { release: 'printer' },
    { time: 1 }, { bringBack: 'Drill' }, { as: 'Mira', lend: 'Ladder', days: 1 },
  ];
  const [first, again] = [await openWorld({ description: quietStreet }), await openWorld({ description: quietStreet })];
  const answers = await play(first, journal);
  assert.deepEqual(answers, ['done', 'tool-is-out', 'lent', 'done', 'done', 'back', 'tool-is-out']);
  assert.deepEqual(first.journal, journal);
  assert.deepEqual(await play(again, first.journal), answers);
  assert.deepEqual(await again.state(), await first.state());
});

test('moves that overlapped while somebody watched play back the same', async () => {
  const [printing, printed] = [Promise.withResolvers<void>(), Promise.withResolvers<void>()];
  const live = await openWorld({ description: quietStreet, factor: 1, wait: () => { printing.resolve(); return printed.promise; } });
  const iga = live.do({ as: 'Iga', lend: 'Drill', days: 3 });
  await printing.promise;
  assert.equal(await live.do({ bringBack: 'Drill' }), 'tool-is-in');
  printed.resolve();
  assert.equal(await iga, 'lent');
  const again = await openWorld({ description: quietStreet });
  assert.deepEqual(await play(again, live.journal), ['done', 'lent', 'tool-is-in', 'done']);
  assert.deepEqual(await again.state(), await live.state());
});

test('moves that began at the same moment play back the same, and a cut journal says what is held', async () => {
  const live = await openWorld({ description: quietStreet });
  assert.deepEqual(await Promise.all([live.do({ as: 'Iga', lend: 'Drill', days: 3 }), live.do({ bringBack: 'Drill' })]), ['lent', 'tool-is-in']);
  assert.deepEqual(await play(await openWorld({ description: quietStreet }), live.journal), ['done', 'lent', 'tool-is-in', 'done']);
  assert.deepEqual(await play(await openWorld({ description: quietStreet }), live.journal.slice(0, 3)), ['done', 'still held', 'tool-is-in']);
});

for (const [operation, what, move, answer] of [
  ['printer', 'loan', { as: 'Iga', lend: 'Drill', days: 3 }, 'lent'],
  ['store', 'loan', { as: 'Iga', lend: 'Drill', days: 3 }, 'lent'],
  ['store', 'return', { bringBack: 'Ladder' }, 'back'],
] as const) test(`killed at the ${operation} in a ${what}, nobody was told that it is done, and it can be done again`, async () => {
  const world = await openWorld({ description: quietStreet });
  let told = false;
  await world.do({ hold: operation });
  void world.do(move).then(() => { told = true; });
  await world.pace.reached(operation);
  const next = await openWorld({ description: quietStreet, saved: await world.state() });
  assert.equal(await next.do(move), answer);
  assert.equal(told, false);
});

test('in a hundred made-up lives what must always hold holds', async () => {
  for (let seed = 1; seed <= 100; seed += 1) {
    const world = await openWorld({ description: quietStreet, seed });
    await play(world, madeUpDays(quietStreet, seed)).catch((broken) => { throw new Error(`${broken.message}\nseed ${seed}, played: ${JSON.stringify(world.journal)}`); });
  }
});

test('a damaged record is a fault, and never an answer', async () => {
  const twice = { tool: 'Drill', person: 'Iga', from: '2031-03-08T09:00:00.000Z', due: '2031-03-15T09:00:00.000Z' };
  const world = await openWorld({ description: quietStreet, saved: { tools: ['Drill'], loans: [twice, { ...twice, person: 'Olek' }] } });
  await assert.rejects(world.app.bringBack('Drill'), { name: 'Fault' });
});

test('a world saved by version 0.1.0 opens, and its tools can come back', async () => {
  const world = await openWorld({ description: quietStreet, saved });
  assert.match((await world.app.board()).rows.map(({ says }) => says).join('\n'), /Iga has it, late since 2031-03-04/);
  assert.equal(await world.do({ bringBack: 'Ladder' }), 'back');
});

test('every result opens with what was real', async () => {
  assert.equal((await openWorld({ description: quietStreet })).what, 'Real: nothing. Simulated: clock, store, printer. World: quiet-street, seed 1, first day 2031-03-10.');
});
