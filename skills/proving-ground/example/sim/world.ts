import { makeApp, type App, type Ports, type Shown } from '../src/app.ts';
import { daysAfter, type Shed } from '../src/shed/domain/shed.ts';
import { chanceOf } from './chance.ts';
import { makePace, type Pace } from './pace.ts';
import { heldClock } from './ports/shared/clock.ts';
import { paperPrinter } from './ports/shed/printer.ts';
import { memoryStore } from './ports/shed/store.ts';
import { ALWAYS_REAL } from './real-only.ts';

/** What a world is made of. Everything in it is invented. */
export type WorldDescription = {
  name: string;
  people: readonly string[];
  tools: readonly string[];
  /** What happened before the first day, in days counted back from it. */
  before: readonly { daysAgo: number; as: string; lend: string; days: number; backAfter?: number }[];
  /** Loans made up from the seed on top of that, all of them closed. */
  madeUpLoans: number;
  /** What a person who looks must be able to find. A judge reads this, a clicker never does. */
  planted: readonly { fact: string; board: RegExp }[];
};

/** Everything that can happen in a world. A test, a person and a clicker all act through these, so a journal is a test. */
export type Move =
  | { as: string; lend: string; days: number }
  | { bringBack: string }
  | { time: number }
  | { printer: 'away' | 'back' }
  | { hold: Operation }
  | { release: Operation };
/** What can stand still halfway: a label, and every write of the store. */
export type Operation = 'printer' | 'store';

export type WorldAsk = {
  description: WorldDescription;
  seed?: number;
  /** The day the world starts on, as YYYY-MM-DD. */
  firstDay?: string;
  /** 0 in tests; a small factor where somebody looks. */
  factor?: number;
  /** The ports that are real instead of simulated. */
  real?: Partial<Ports>;
  /** A state saved earlier, opened in place of the one the description makes. */
  saved?: Shed;
  /** Hears of every change of the journal, to keep it outside. */
  onJournal?: (journal: readonly Move[]) => void;
  /** How time passes for an operation that takes some. */
  wait?: (ms: number) => Promise<void>;
};

/** What must hold after every move in every world. Each gives the sentence that says what broke, or nothing. */
const INVARIANTS: Record<string, (before: Shed, now: Shed) => string | undefined> = {
  'nothing is lost': (before, now) => {
    const gone = before.loans.find((old) => !now.loans.some(({ tool, from }) => tool === old.tool && from === old.from));
    return gone && `the loan of ${gone.tool} to ${gone.person} is gone`;
  },
  'a tool is in one place': (_before, now) => {
    const out = now.loans.filter((loan) => !loan.back).map(({ tool }) => tool);
    const twice = out.find((tool, index) => out.indexOf(tool) !== index);
    return twice && `${twice} is lent to two people at once`;
  },
};

/** How long an operation takes on the real machine, in milliseconds. */
const TIMES = { printer: 4000 };
const MORNING = 'T09:00:00.000Z';

export type World = {
  /** The line every result opens with. */
  what: string;
  simulated: readonly string[];
  /** The application as the page gets it. What is done through it is in the journal too. */
  app: Shown;
  pace: Pace;
  journal: Move[];
  labels: readonly string[];
  do(move: Move): Promise<string>;
  /** What the store holds, to save it or to look under the screen. */
  state(): Promise<Shed>;
};

export async function openWorld({ description, seed = 1, firstDay = '2031-03-10', factor = 0, real: chosen = {}, saved, onJournal, wait }: WorldAsk): Promise<World> {
  const first = `${firstDay}${MORNING}`;
  const clock = heldClock(first);
  const journal: Move[] = [];
  const pace = makePace(TIMES, factor, wait);
  let lives = false;
  const printer = paperPrinter(async (label) => {
    if (!lives) return;
    const line = journal.findLast((move) => 'lend' in move && label.startsWith(`${move.lend}: ${move.as},`)) as Move;
    if (await pace.take('printer') === 'held' || journal.at(-1) === line) return;
    // Something else happened while this was printing. Held and released, it happens in the same order in a replay.
    journal.splice(journal.indexOf(line), 0, { hold: 'printer' });
    journal.push({ release: 'printer' });
    onJournal?.(journal);
  });
  const real: Partial<Ports> = { ...ALWAYS_REAL, ...chosen };
  const store = memoryStore(saved, async () => { if (lives) await pace.take('store'); });
  const ports: Ports = { clock, store, printer, ...real };
  const app = makeApp(ports);
  if (!saved) await livedIn(app, clock, description, seed, first);
  clock.to(first);
  lives = true;

  let seen = await ports.store.read();
  const simulated = Object.keys(ports).filter((port) => !(port in real));
  /** Writes a move down, makes it, and holds the world to its invariants. */
  const through = async <T>(move: Move, make: () => Promise<T>): Promise<T> => {
    journal.push(move);
    onJournal?.(journal);
    const answer = await make();
    const now = await ports.store.read();
    for (const [name, broken] of Object.entries(INVARIANTS)) {
      const why = broken(seen, now);
      if (why) throw new Error(`${name}: ${why}, after move ${journal.indexOf(move) + 1}, ${JSON.stringify(move)}`);
    }
    seen = now;
    return answer;
  };
  const shown: Shown = {
    board: app.board,
    lend: (ask) => through({ as: ask.person, lend: ask.tool, days: ask.days }, () => app.lend(ask)),
    bringBack: (tool) => through({ bringBack: tool }, () => app.bringBack(tool)),
  };
  const surroundings = (move: Exclude<Move, { lend: string } | { bringBack: string }>) => {
    if ('time' in move) { clock.to(daysAfter(clock.now(), move.time)); return; }
    const port = 'hold' in move ? move.hold : 'release' in move ? move.release : 'printer';
    if (!simulated.includes(port)) throw new Error(`the ${port} is real here, so nobody can move it`);
    if ('hold' in move) pace.hold(move.hold);
    else if ('release' in move) pace.release(move.release);
    else printer.away = move.printer === 'away';
  };
  return {
    simulated,
    what: `Real: ${Object.keys(real).join(', ') || 'nothing'}. Simulated: ${simulated.join(', ')}. World: ${saved ? 'a saved one' : `${description.name}, seed ${seed}`}, first day ${firstDay}.`,
    app: shown,
    pace,
    journal,
    labels: printer.labels,
    async do(move) {
      if ('lend' in move) { const result = await shown.lend({ tool: move.lend, person: move.as, days: move.days }); return result.ok ? 'lent' : result.refused; }
      if ('bringBack' in move) { const result = await shown.bringBack(move.bringBack); return result.ok ? 'back' : result.refused; }
      return through(move, async () => { surroundings(move); return 'done'; });
    },
    state: () => ports.store.read(),
  };
}

/** The life of the world before its first day, made by the application itself. */
async function livedIn(app: App, clock: ReturnType<typeof heldClock>, { people, tools, before, madeUpLoans }: WorldDescription, seed: number, first: string) {
  const chance = chanceOf(seed);
  const one = <T>(from: readonly T[]): T => from[chance(from.length)] as T;
  const made = Array.from({ length: madeUpLoans }, (_, index) => ({ daysAgo: 30 + (madeUpLoans - index) * 8, as: one(people), lend: one(tools), days: 7, backAfter: 1 + chance(6) }));
  for (const tool of tools) await app.addTool(tool);
  for (const { daysAgo, as, lend, days, backAfter } of [...made, ...before]) {
    clock.to(daysAfter(first, -daysAgo));
    const lent = await app.lend({ tool: lend, person: as, days });
    if (!lent.ok) throw new Error(`the world cannot be made: ${as} asked for ${lend} and got ${lent.refused}`);
    if (backAfter === undefined) continue;
    clock.to(daysAfter(first, backAfter - daysAgo));
    await app.bringBack(lend);
  }
}

/** Plays a journal in a world, and gives what each move was answered. In a journal that was cut a move can stay held. */
export async function play(world: World, journal: readonly Move[]): Promise<string[]> {
  const answers: Promise<string>[] = [];
  const standing: Promise<string>[] = [];
  for (const move of journal) {
    const stands = world.pace.anyReached().then(() => true);
    const answer = world.do(move);
    answers.push(answer);
    const goes = 'release' in move ? standing.shift() ?? answer : answer;
    if (await Promise.race([goes.then(() => false), stands])) standing.push(goes);
  }
  return Promise.all(answers.map((answer) => standing.includes(answer) ? 'still held' : answer));
}
