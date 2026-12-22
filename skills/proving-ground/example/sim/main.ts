import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDoor } from '../src/doors/http.ts';
import { REAL_SETS, type RealSet } from './real-sets.ts';
import { openWorld, play, type Move } from './world.ts';
import { quietStreet } from './worlds/quiet-street.ts';

const USAGE = `node sim/main.ts demo|clickers [seed] [${Object.keys(REAL_SETS).join('|')}] [port]   opens a world in the browser
node sim/main.ts play <journal> [moves]              plays a journal, or its first moves, with nothing real
node sim/main.ts save                                prints the state of the world, to keep it at a release`;
/** A person sees the printer work for a second; clickers wait for less. */
const FACTORS: Record<string, number> = { demo: 0.25, clickers: 0.05 };

type Journal = { world: { seed: number; firstDay: string; set: RealSet }; moves: readonly Move[] };

async function serve(mode: string, seed: number, set: RealSet, port: number) {
  const folder = mkdtempSync(join(tmpdir(), 'tool-shed-'));
  const path = join(folder, 'journal.json');
  const firstDay = new Date().toISOString().slice(0, 10);
  const world = await openWorld({
    description: quietStreet, seed, firstDay, factor: FACTORS[mode], real: await REAL_SETS[set](folder),
    onJournal: (moves) => writeFileSync(path, JSON.stringify({ world: { seed, firstDay, set }, moves } satisfies Journal, null, 1)),
  });
  const button = (name: string, value: string, says: string) => `<button name="${name}" value="${value}">${says}</button>`;
  const plain = (text: string) => text.replace(/[&<>]/g, (sign) => `&#${sign.charCodeAt(0)};`);
  const before = world.labels.length;
  const around = () => `<aside style="border:1px solid;padding:1em"><b>This is a demo. Nothing here is real life.</b> ${world.what}
<form method="post" action="/world">${button('time', '1', 'next day')}${world.simulated.includes('printer') ? ` ${button('printer', 'away', 'printer away')} ${button('printer', 'back', 'printer back')}` : ''}</form>
Printed since the start: ${world.labels.slice(before).map(plain).join(' · ') || 'nothing'}</aside>`;
  const { address } = await openDoor(world.app, port, {
    page: (html) => html.replace('<body>', () => `<body>${around()}`),
    other: async (address, form) => {
      if (address !== '/world') return false;
      if (form.get('time')) await world.do({ time: Number(form.get('time')) });
      else await world.do({ printer: form.get('printer') === 'away' ? 'away' : 'back' });
      return true;
    },
  });
  console.log(`${world.what}\nopen at ${address}\njournal in ${path}`);
}

async function replay(path: string, count: number) {
  const { world: { seed, firstDay }, moves } = JSON.parse(readFileSync(path, 'utf8')) as Journal;
  const world = await openWorld({ description: quietStreet, seed, firstDay });
  console.log(world.what);
  const answers = await play(world, moves.slice(0, count));
  answers.forEach((answer, index) => console.log(`${index + 1}. ${JSON.stringify(moves[index])}  ${answer}`));
}

const [mode = '', first = '', set = 'nothing', port = '4601'] = process.argv.slice(2);
if (mode in FACTORS && set in REAL_SETS) await serve(mode, Number(first || 1), set as RealSet, Number(port));
else if (mode === 'play' && first) await replay(first, set === 'nothing' ? Infinity : Number(set));
else if (mode === 'save') console.log(JSON.stringify(await (await openWorld({ description: quietStreet })).state(), null, 2));
else { console.error(USAGE); process.exitCode = 2; }
