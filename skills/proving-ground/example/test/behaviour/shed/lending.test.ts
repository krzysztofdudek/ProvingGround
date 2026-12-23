import assert from 'node:assert/strict';
import test from 'node:test';
import { openWorld } from '../../../sim/world.ts';
import { quietStreet } from '../../../sim/worlds/quiet-street.ts';
import { boardPage } from '../../../src/shed/screens/board.ts';

const rowOf = async (world: Awaited<ReturnType<typeof openWorld>>, tool: string) => (await world.app.board()).rows.find((row) => row.tool === tool);

test('a tool that is lent leaves the shed with a label, and comes back', async () => {
  const world = await openWorld({ description: quietStreet });
  const printed = world.labels.length;
  assert.equal(await world.do({ as: 'Olek', lend: 'Drill', days: 3 }), 'lent');
  assert.equal(world.labels[printed], 'Drill: Olek, back by 2031-03-13');
  assert.equal((await rowOf(world, 'Drill'))?.says, 'Olek has it, back by 2031-03-13');
  assert.equal(await world.do({ bringBack: 'Drill' }), 'back');
  assert.equal((await rowOf(world, 'Drill'))?.says, 'in the shed');
});

test('a tool turns late the day after its last one, at any hour', async () => {
  const world = await openWorld({ description: quietStreet });
  await world.do({ as: 'Olek', lend: 'Drill', days: 3 });
  await world.do({ time: 3.6 });
  assert.equal((await rowOf(world, 'Drill'))?.late, false);
  await world.do({ time: 0.1 });
  assert.equal((await rowOf(world, 'Drill'))?.late, true);
});

test('what cannot be done is refused by name', async () => {
  const world = await openWorld({ description: quietStreet });
  assert.equal(await world.do({ as: 'Olek', lend: 'Ladder', days: 3 }), 'tool-is-out');
  assert.equal(await world.do({ as: 'Olek', lend: 'Boat', days: 3 }), 'no-such-tool');
  assert.equal(await world.do({ as: 'Olek', lend: 'Drill', days: 0 }), 'wrong-days');
  assert.equal(await world.do({ as: 'Olek', lend: 'Drill', days: 1e9 }), 'wrong-days');
  assert.equal(await world.do({ bringBack: 'Drill' }), 'tool-is-in');
});

test('without the printer nothing is lent', async () => {
  const world = await openWorld({ description: quietStreet });
  await world.do({ printer: 'away' });
  assert.equal(await world.do({ as: 'Olek', lend: 'Drill', days: 3 }), 'printer-away');
  assert.equal((await rowOf(world, 'Drill'))?.says, 'in the shed');
});

test('two people ask for one tool while its label is printing, and one gets it', async () => {
  const world = await openWorld({ description: quietStreet });
  await world.do({ hold: 'printer' });
  const iga = world.do({ as: 'Iga', lend: 'Drill', days: 3 });
  await world.pace.reached('printer');
  assert.equal(await world.do({ as: 'Olek', lend: 'Drill', days: 3 }), 'lent');
  await world.do({ release: 'printer' });
  assert.equal(await iga, 'tool-is-out');
});

test('a tool comes back twice and is lent again in between, and the new loan stays', async () => {
  const world = await openWorld({ description: quietStreet });
  await world.do({ hold: 'store' });
  const late = world.do({ bringBack: 'Ladder' });
  await world.pace.reached('store');
  assert.equal(await world.do({ bringBack: 'Ladder' }), 'back');
  assert.equal(await world.do({ as: 'Olek', lend: 'Ladder', days: 3 }), 'lent');
  await world.do({ release: 'store' });
  assert.equal(await late, 'tool-is-in');
  assert.equal((await rowOf(world, 'Ladder'))?.says, 'Olek has it, back by 2031-03-13');
});

test('a name that holds a tag is shown as text', async () => {
  const world = await openWorld({ description: { ...quietStreet, tools: [...quietStreet.tools, '<i>Rake</i>'] } });
  const page = boardPage(await world.app.board());
  assert.match(page, /Rake/);
  assert.doesNotMatch(page, /<i>Rake/);
});
