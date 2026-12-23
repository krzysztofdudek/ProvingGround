// The faults that test/planted.mjs plants, one at a time. Rewrite both lists for the project. Enough is: for the law one for
// each rule and each forbidden direction, and one for each way round a rule that somebody has found; for the application
// one for each promise that a test guards, contracts and invariants included, and one for each line that joins the parts.
// Beyond that a fault goes in only when the list has none of its kind.
//
// `add` puts lines at the end of a file or makes a new one, `swap` replaces a text that must be there, `drop` removes
// the file, `files` writes several, `rename` renames a word in every file of `within`. `by` names the rule or the test that
// must catch it. Without it whatever goes red has caught a fault of the application, and one of the law is a clean case, which
// must be left alone.

/**
 * Programs that the tests start and whose reading nobody sees, although nothing they read can change an answer, as 'the command or
 * its beginning': 'why'. A fault whose test starts any other program that is not Node is planted every time.
 */
export const READS_NOTHING = {
  'node test/planted.mjs': 'the tests of the tools start it in a project they made themselves',
  'node test/run.mjs': 'the same',
  'node test/watch.mjs': 'the same',
  'node test/one.mjs': 'the same, and the tests read what it wrote down',
  'node --env-file=other.env test/one.mjs': 'the same',
  'node --require=./lib/first.cjs test/one.mjs': 'the same',
};
/** The names of the environment values that the tests need. They get no others beside PATH and HOME. */
export const ENVIRONMENT = [];

const LEND = 'src/shed/use-cases/lend-tool.ts';
const BRING_BACK = 'src/shed/use-cases/bring-back-tool.ts';
const SHED = 'src/shed/domain/shed.ts';
const BOARD = 'src/shed/screens/board.ts';
const STORE = 'src/shed/adapters/store/file.ts';
const DOOR = 'src/doors/http.ts';
const LENDING = 'test/behaviour/shed/lending.test.ts';
const WORLD = 'test/behaviour/shed/world.test.ts';
const CONTRACT = 'test/contracts/shed/store.test.ts';
const PRINTERS = 'test/contracts/shed/printer.test.ts';
const PROGRAMS = 'test/smoke/programs.test.ts';
const TOOLS = 'test/smoke/tools.test.ts';
const KEPT = 'test/smoke/kept.test.ts';
const CLOCK = 'src/shared/adapters/clock/system.ts';
const LAWS = '.lawcheck/law.yaml';
const ALLOWED = '.lawcheck/rules/lib/allowed.mjs';

/** `by` is the rule or code of Lawcheck that must name the file `at`, or `seen` when it names another one. */
export const LAW = [
  { what: 'a use case takes a real adapter', at: LEND, add: "import { fileStore } from '../adapters/store/file.ts';", by: 'forbidden-use' },
  { what: 'the domain uses a use case', at: SHED, add: "export { lendTool } from '../use-cases/lend-tool.ts';", by: 'forbidden-use' },
  { what: 'a screen asks the store itself', at: BOARD, add: "import type { Store } from '../ports/store.ts';", by: 'forbidden-use' },
  { what: 'the program that ships takes the simulator', at: 'src/main.ts', add: "import { openWorld } from '../sim/world.ts';", by: 'forbidden-use' },
  { what: 'the simulator takes a real adapter beside its real sets', at: 'sim/world.ts', add: "import { fileStore } from '../src/shed/adapters/store/file.ts';", by: 'forbidden-use' },
  { what: 'a test of behaviour takes a real adapter', at: LENDING, add: "import { fileStore } from '../../../src/shed/adapters/store/file.ts';", by: 'forbidden-use' },
  { what: 'a file in a place that means nothing', at: 'src/shed/helpers/dates.ts', add: 'export const DAY = 86400000;', by: 'untyped-file' },
  { what: 'a test under a name that no run finds', at: 'test/behaviour/shed/lending.spec.ts', add: "import test from 'node:test';", by: 'untyped-file' },
  { what: 'a use case reads a file', at: LEND, add: "import { readFileSync } from 'node:fs';", by: 'nothing-from-outside' },
  { what: 'the domain reads the environment', at: SHED, add: 'export const LIMIT = process.env.LIMIT;', by: 'nothing-from-outside' },
  { what: 'a use case calls the network by another name', at: LEND, add: "export const ask = () => global.fetch('/tools');", by: 'nothing-from-outside' },
  { what: 'a screen calls the network', at: BOARD, add: "export const load = () => fetch('/tools');", by: 'nothing-from-outside' },
  { what: 'the composition imports by a computed name', at: 'src/app.ts', add: 'export const more = (name: string) => import(name);', by: 'nothing-from-outside' },
  { what: 'a use case reads the clock of the machine', at: LEND, swap: ['clock.now()', 'new Date().toISOString()'], by: 'time-and-chance-through-ports' },
  { what: 'an adapter stamps what it saves', at: STORE, add: 'export const savedAt = () => Date.now();', by: 'time-and-chance-through-ports' },
  { what: 'the clock under another name', at: SHED, add: 'const { now } = Date;\nexport const today = now;', by: 'time-and-chance-through-ports' },
  { what: 'a screen starts a timer', at: BOARD, add: 'export const later = (run: () => void) => setTimeout(run, 300);', by: 'time-and-chance-through-ports' },
  { what: 'the domain rolls a die', at: SHED, add: 'export const lucky = () => Math.random() < 0.5;', by: 'time-and-chance-through-ports' },
  { what: 'an adapter makes up an id', at: STORE, add: "import { randomUUID as id } from 'node:crypto';", by: 'time-and-chance-through-ports' },
  { what: 'a use case reads the new clock of the language', at: LEND, swap: ['clock.now()', 'Temporal.Now.instant().toString()'], by: 'time-and-chance-through-ports' },
  { what: 'an adapter starts a timer by a name in quotes', at: STORE, add: "globalThis['setTimeout'](() => {}, 300);", by: 'time-and-chance-through-ports' },
  { what: 'a refusal is thrown', at: LEND, swap: ["return refuse('no-such-tool')", "throw new Error('no such tool')"], by: 'refusals-are-returned' },
  { what: 'a refusal is a rejected promise', at: LEND, swap: ["return refuse('no-such-tool')", "return Promise.reject(new Error('no such tool'))"], by: 'refusals-are-returned' },
  { what: 'a refusal is thrown as a fault of its own making', at: LEND, add: 'const fault = (why: string) => new Error(why);\nexport const stop = () => { throw fault(\'no such tool\'); };', by: 'refusals-are-returned' },
  { what: 'a use case swallows a fault', at: LEND, add: 'export const quietly = async (store: Store) => { try { return await store.read(); } catch { return undefined; } };', by: 'faults-reach-the-door' },
  { what: 'a use case swallows a fault of a promise', at: LEND, add: 'export const softly = (store: Store) => store.read().catch(() => undefined);', by: 'faults-reach-the-door' },
  { what: 'a damaged file is read as an empty one', at: STORE, swap: ["      if ((error as { code?: string }).code === 'ENOENT') return EMPTY;\n      throw error;", '      return EMPTY;'], by: 'faults-reach-the-door' },
  { what: 'a new port with nothing behind it', at: 'src/shed/ports/mail.ts', add: 'export type Mail = { send(to: string): Promise<void> };', by: 'port-has-two-sides' },
  { what: 'a port loses its simulated side', at: 'sim/ports/shed/printer.ts', drop: true, seen: 'src/shed/ports/printer.ts', by: 'port-has-two-sides' },
  { what: 'an adapter that lies in no folder of a port', at: 'src/shed/adapters/mail.ts', add: 'export const mail = {};', by: 'port-has-two-sides' },
  { what: 'an adapter without a port', at: 'src/shed/adapters/mail/smtp.ts', add: 'export const mail = {};', by: 'port-has-two-sides' },
  { what: 'a contract that runs on one side only', at: CONTRACT, swap: ["contract('real', async (t) => fileStore(await folderFor(t)));", "/* contract('real', async (t) => fileStore(await folderFor(t))); */"], by: 'port-has-two-sides' },
  { what: 'a contract whose real side is the simulated one', at: CONTRACT, swap: ["contract('real', async (t) => fileStore(await folderFor(t)));", "contract('real', async () => memoryStore());"], by: 'port-has-two-sides' },
  { what: 'the simulator takes a real side that is not on the real-only list', at: 'sim/real-only.ts', add: "export { fileStore } from '../src/shed/adapters/store/file.ts';", by: 'port-has-two-sides' },
  { what: 'an adapter asks for the mode in quotes', at: STORE, add: "export const kind = (mode: string) => mode === 'demo' ? 1 : 2;", by: 'app-does-not-know-the-simulator' },
  { what: 'an adapter asks whether it is simulated', at: STORE, add: "export const quiet = process.env.SIMULATED === 'yes';", by: 'app-does-not-know-the-simulator' },
  { what: 'a screen knows of a demo', at: BOARD, add: "export const mark = (options: { demo: boolean }) => options.demo ? '!' : '';", by: 'app-does-not-know-the-simulator' },
  { what: 'a program knows the simulator by its path, and the simulator lies in another folder', at: LAWS, swap: ['paths: ["sim/*.ts", ', 'paths: ["sim/*.ts", "stage/*.ts", '], files: { 'stage/world.ts': 'export {};', 'src/main.ts': "export const other = 'stage/world.ts';" }, seen: 'src/main.ts', by: 'app-does-not-know-the-simulator' },
  { what: 'the law no longer finds the simulator', at: LAWS, swap: ['paths: ["sim/*.ts", ', 'paths: ["simulator/*.ts", '], seen: 'src/app.ts', by: 'app-does-not-know-the-simulator' },
  { what: 'a test of behaviour sleeps', at: LENDING, add: 'await new Promise((resolve) => setTimeout(resolve, 50));', by: 'tests-never-wait' },
  { what: 'a test sleeps under another name', at: LENDING, add: 'const later = setTimeout;', by: 'tests-never-wait' },
  { what: 'a test of the whole program sleeps', at: 'test/smoke/programs.test.ts', add: "import { setTimeout as pause } from 'node:timers/promises';", by: 'tests-never-wait' },
  { what: 'a test sleeps in a shell', at: CONTRACT, add: "import { execSync } from 'node:child_process';\nexecSync('sleep 1');", by: 'tests-never-wait' },
  { what: 'a test starts the program sleep', at: CONTRACT, add: "import { execFileSync } from 'node:child_process';\nexecFileSync('sleep', ['1']);", by: 'tests-never-wait' },
  { what: 'a test turns round until the clock says so', at: CONTRACT, add: 'const until = Date.now() + 500;\nwhile (Date.now() < until);', by: 'tests-never-wait' },
  { what: 'a test sends a page a pause as text', at: PROGRAMS, add: "export const rest = 'new Promise((done) => setTimeout(done, 900))';", by: 'tests-never-wait' },
  { what: 'a test waits through a helper', at: PROGRAMS, add: "import { wait } from '../driver/program.ts';\nawait wait(900);", by: 'tests-never-wait' },
  { what: 'a test waits through a helper for a length with a name', at: PROGRAMS, add: "import { wait, LONG } from '../driver/program.ts';\nawait wait(LONG);", by: 'tests-never-wait' },
  { what: 'a test holds a deadline of its own', at: LENDING, add: "test('in time', { timeout: 50 }, () => {});", by: 'tests-never-wait' },
  { what: 'a test sleeps in a shell in a shell', at: CONTRACT, add: "import { execSync } from 'node:child_process';\nexecSync(\"sh -c 'sleep 1'\");", by: 'tests-never-wait' },
  { what: 'a test of behaviour drives a program', at: LENDING, add: "import { started } from '../../driver/program.ts';", by: 'forbidden-use' },
  { what: 'a test of behaviour starts a program', at: LENDING, add: "import { execFileSync } from 'node:child_process';", by: 'tests-start-nothing' },
  { what: 'a test of behaviour calls the network', at: LENDING, add: "await fetch('http://127.0.0.1:4600');", by: 'tests-start-nothing' },
  { what: 'a world names an address that could be real', at: 'sim/worlds/quiet-street.ts', add: "export const printer = 'https://print.a-shed-nobody-registered.com/jobs';", by: 'invented-only' },
  { what: 'a world names a host without a scheme', at: 'sim/worlds/quiet-street.ts', add: "export const printer = 'print.a-shed-nobody-registered.com';", by: 'invented-only' },
  { what: 'a world names a machine of a private network', at: 'sim/worlds/quiet-street.ts', add: "export const printer = '10.1.2.3:9100';", by: 'invented-only' },
  { what: 'a world holds a telephone number that could be real', at: 'sim/worlds/quiet-street.ts', add: "export const mira = '+999 555 010 020';", by: 'invented-only' },
  { what: 'the demo takes a key of the machine', at: 'sim/real-sets.ts', add: 'export const KEY = process.env.PRINTER_KEY;', by: 'invented-only' },
  { what: 'the demo imports the environment of the machine', at: 'sim/main.ts', add: "import { env } from 'node:process';", by: 'invented-only' },
  { what: 'the demo takes the environment apart', at: 'sim/main.ts', add: 'const {\n  env,\n} = process;', by: 'invented-only' },
  { what: 'a simulator in another folder reads the environment', at: LAWS, swap: ['paths: ["sim/real-sets.ts"]', 'paths: ["sim/real-sets.ts", "stage/real-sets.ts"]'], files: { 'stage/real-sets.ts': 'export const KEY = process.env.PRINTER_KEY;' }, seen: 'stage/real-sets.ts', by: 'invented-only' },
  { what: 'a known place without a reason', at: ALLOWED, swap: ['KNOWN_PLACES = {}', "KNOWN_PLACES = { 'print.a-shed-nobody-registered.com': '' }"], files: { 'sim/worlds/city.ts': "export const printer = 'https://print.a-shed-nobody-registered.com/jobs';" }, seen: 'sim/worlds/city.ts', by: 'invented-only' },
  { what: 'nothing: a new feature area, with no word of it in the law', files: {
    'src/keys/domain/key.ts': 'export type Key = { hook: string };\nexport const simulateCost = (days: number) => Math.max(1, days);',
    'src/keys/ports/lock.ts': "import type { Key } from '../domain/key.ts';\nexport type Lock = { open(key: Key): Promise<'open' | 'stuck'> };",
    'src/keys/adapters/lock/door.ts': "import { connect } from 'node:net';\nimport type { Lock } from '../../ports/lock.ts';\nexport const doorLock = (port: number): Lock => ({ open: ({ hook }) => new Promise((resolve) => { connect(port).once('error', () => resolve('stuck')).end(hook, () => resolve('open')); }) });",
    'src/keys/use-cases/open-shed.ts': "import type { Lock } from '../ports/lock.ts';\nexport const openShed = (lock: Lock, document: { hook: string }) => lock.open(document);",
    'src/keys/screens/hook.state.ts': "import type { Key } from '../domain/key.ts';\nexport const hookOf = ({ hook }: Key) => /key/.test(hook) ? `the latest contest key hangs on ${hook}` : 'http://www.w3.org/2000/svg';",
    'sim/ports/keys/lock.ts': "import type { Lock } from '../../../src/keys/ports/lock.ts';\nexport const easyLock = (): Lock => ({ open: async () => 'open' });",
    'test/contracts/keys/lock.test.ts': "import assert from 'node:assert/strict';\nimport test from 'node:test';\nimport { easyLock } from '../../../sim/ports/keys/lock.ts';\nimport { doorLock } from '../../../src/keys/adapters/lock/door.ts';\nimport type { Lock } from '../../../src/keys/ports/lock.ts';\nfunction contract(side: string, make: () => Lock) {\n  test(`${side} lock: answers`, async () => { assert.ok(await make().open({ hook: 'one' })); });\n}\n[1].forEach(() => {\n  contract('simulated', easyLock);\n  contract('real', () => doorLock(1));\n});",
  } },
  { what: 'nothing: a port on the real-only list, with a reason, in a world of a test', files: {
    'src/shed/ports/barcode.ts': 'export type Barcode = { draw(text: string): string };',
    'src/shed/adapters/barcode/bars.ts': "import type { Barcode } from '../../ports/barcode.ts';\nexport const bars: Barcode = { draw: (text) => text.replace(/./g, '|') };",
    'sim/real-only.ts': "import { bars } from '../src/shed/adapters/barcode/bars.ts';\nexport const ALWAYS_REAL = { barcode: bars };",
    'sim/labels.ts': "import { ALWAYS_REAL } from './real-only.ts';\nexport const labelOf = (tool: string) => ALWAYS_REAL.barcode.draw(tool);",
    'test/behaviour/shed/labels.test.ts': "import assert from 'node:assert/strict';\nimport test from 'node:test';\nimport { labelOf } from '../../../sim/labels.ts';\ntest('a label has a bar for each letter', () => { assert.equal(labelOf('Saw'), '|||'); });",
  }, at: ALLOWED, swap: ['REAL_ONLY = {}', "REAL_ONLY = { 'shed/barcode': 'draws in memory and reaches nothing' }"] },
  { what: 'nothing: a place the product knows by name, with a reason', files: { 'sim/worlds/city.ts': "export const printer = 'https://print.a-shed-nobody-registered.com/jobs';" }, at: ALLOWED, swap: ['KNOWN_PLACES = {}', "KNOWN_PLACES = { 'print.a-shed-nobody-registered.com': 'the one maker whose labels the shed prints' }"] },
  { what: 'nothing: a word of the product that sounds like a simulator, with a reason', files: { 'src/shed/domain/visit.ts': "export const demo = 'a neighbour shows how the saw works';" }, at: ALLOWED, swap: ['OWN_WORDS = {}', "OWN_WORDS = { demo: 'the visit where a tool is shown' }"] },
  { what: 'nothing: what was not expected is thrown again, and a socket has a limit that is handed in', files: {
    'src/shed/use-cases/read-list.ts': "import { refuse } from '../domain/shed.ts';\nimport { fault } from '../domain/fault';\nexport function readList(text: string) {\n  if (text === undefined) throw fault('nothing to read');\n  try { return JSON.parse(text) as string[]; } catch (error) { if (error instanceof SyntaxError) return refuse('no-such-tool'); throw error; }\n}",
    'src/shed/adapters/store/socket.ts': "import { connect } from 'node:net';\nexport const reach = (port: number, limit: number) => connect(port).setTimeout(limit);",
  } },
  { what: 'nothing: an expected failure is caught and says so, and dates are reckoned with', at: SHED, add: "export function toolsOf(text: string) { try { return JSON.parse(text) as string[]; } catch { /* people paste anything here */ return refuse('no-such-tool'); } }\nexport const parts = (day: string) => [Temporal.PlainDate.from(day), Math.max(1, Date.parse(day))];" },
];

/** `tests` are the files that should notice, and only they run. `by` is a part of what they must say: the name of the test, or the invariant that broke. */
export const APPLICATION = [
  { what: 'the answer of the store is ignored', at: LEND, swap: ["return await store.addLoan(loan) === 'added' ? done(loan) : refuse('tool-is-out');", 'await store.addLoan(loan); return done(loan);'], tests: [LENDING], by: 'two people ask for one tool' },
  { what: 'a loan is saved before its label is printed', at: LEND, swap: ['  if (await printer.print(', '  await store.addLoan(loan);\n  if (await printer.print('], tests: [WORLD], by: 'killed at the printer in a loan' },
  { what: 'a return is answered before it is saved', at: BRING_BACK, swap: ["return await store.closeLoan(loan, clock.now()) === 'closed' ? done(loan) : refuse('tool-is-in');", 'void store.closeLoan(loan, clock.now()); return done(loan);'], tests: [WORLD], by: 'killed at the store in a return' },
  { what: 'a return waited, and does not ask whether the loan is still the same', at: BRING_BACK, swap: ["return await store.closeLoan(loan, clock.now()) === 'closed' ? done(loan) : refuse('tool-is-in');", 'await store.closeLoan(loan, clock.now()); return done(loan);'], tests: [LENDING], by: 'a tool comes back twice' },
  { what: 'a return that waited ends whatever loan is open by then', at: SHED, swap: ['one.tool === other.tool && one.person === other.person && one.from === other.from', 'one.tool === other.tool'], tests: [CONTRACT], by: 'store: a loan that has ended' },
  { what: 'a tool is late on its last day', at: SHED, swap: ['loan.due.slice(0, 10) < now.slice(0, 10)', 'loan.due < now'], tests: [LENDING], by: 'a tool turns late' },
  { what: 'a tool is late by the day of the machine\'s own time zone', at: SHED, swap: ['loan.due.slice(0, 10) < now.slice(0, 10)', "new Date(loan.due).toLocaleDateString('sv') < new Date(now).toLocaleDateString('sv')"], tests: [LENDING], by: 'a tool turns late' },
  { what: 'a damaged record passes for a loan', at: SHED, swap: ['if (another) throw', 'if (another && !loan) throw'], tests: [WORLD], by: 'a damaged record' },
  { what: 'a missing printer is not noticed', at: LEND, swap: ["=== 'away'", "=== 'broken' as string"], tests: [LENDING], by: 'without the printer' },
  { what: 'a name is put on the page as it is', at: BOARD, swap: ['<b>${plain(tool)}</b>', '<b>${tool}</b>'], tests: [LENDING], by: 'a name that holds a tag' },
  { what: 'a field of the saved state gets another name', rename: ['due', 'backBy'], within: ['src', 'sim', 'test/contracts'], tests: [WORLD], by: 'a world saved by version 0.1.0' },
  { what: 'the file of the store gets another shape', at: STORE, swap: ["JSON.parse(await readFile(path, 'utf8'))", "JSON.parse(await readFile(path, 'utf8')).shed"], tests: [CONTRACT], by: 'real store: opens the file that version 0.1.0 saved' },
  { what: 'the real store lends one tool twice', at: STORE, swap: ["if (openLoan(shed, loan.tool)) return 'tool-is-out';", ''], tests: [CONTRACT], by: 'real store: of two loans' },
  { what: 'the real store forgets to take turns', at: STORE, swap: ['last.then(work, work)', 'work()'], tests: [CONTRACT], by: 'real store: of two loans' },
  { what: 'coming back rewrites the days of older loans', at: STORE, swap: ['isSame(one, loan) && !one.back ? { ...one, back }', 'one.tool === loan.tool ? { ...one, back }'], tests: [CONTRACT], by: 'real store: a tool goes out' },
  { what: 'the real store adds one tool twice', at: STORE, swap: ['if (!shed.tools.includes(tool)) ', ''], tests: [CONTRACT], by: 'real store: a tool that is added twice' },
  { what: 'a damaged file is read as an empty one, and a comment says that this is fine', at: STORE, swap: ["      if ((error as { code?: string }).code === 'ENOENT') return EMPTY;\n      throw error;", '      /* no file yet */ return EMPTY;'], tests: [CONTRACT], by: 'real store: a damaged file' },
  { what: 'the store writes straight over what it saved', at: STORE, swap: ["await writeFile(`${path}.new`, JSON.stringify(shed));\n    await rename(`${path}.new`, path);", 'await writeFile(path, JSON.stringify(shed));'], tests: [CONTRACT], by: 'real store: a write that cannot be finished' },
  { what: 'the simulated store lends one tool twice', at: 'sim/ports/shed/store.ts', swap: ["if (openLoan(shed, loan.tool)) return 'tool-is-out';", ''], tests: [CONTRACT], by: 'simulated store: of two loans' },
  { what: 'a tool stands in two places', at: 'sim/ports/shed/store.ts', swap: ["if (openLoan(shed, loan.tool)) return 'tool-is-out';", ''], tests: [WORLD], by: 'a tool is in one place' },
  { what: 'a loan that ends is thrown away', at: 'sim/ports/shed/store.ts', swap: ['shed.loans.map((one) => isSame(one, loan) && !one.back ? { ...one, back } : one)', 'shed.loans.filter((one) => !isSame(one, loan))'], tests: [WORLD], by: 'nothing is lost' },
  { what: 'one label writes over another', at: 'src/shed/adapters/printer/spool.ts', swap: ["{ flag: 'wx' }", '{}'], tests: [PRINTERS], by: 'real printer: two labels' },
  { what: 'a port is real in every world, and the line that says so has to follow', at: 'sim/real-only.ts', swap: ['ALWAYS_REAL = {}', "ALWAYS_REAL = { clock: { now: () => '2031-03-10T09:00:00.000Z' } }"], tests: [WORLD], by: 'every result opens with what was real' },
  { what: 'the journal forgets what overlapped', at: 'sim/world.ts', swap: ["journal.push({ release: 'printer' });", ''], tests: [WORLD], by: 'moves that overlapped' },
  { what: 'the code under a test holds a pause', at: 'sim/world.ts', swap: ['factor = 0,', 'factor = 0.1,'], tests: [LENDING], by: 'stood still' },
  { what: 'the page sends a loan to an address nobody answers', at: DOOR, swap: ["path === '/lend'", "path === '/borrow'"], tests: [PROGRAMS], by: 'the program that ships' },
  { what: 'the page brings a tool back to an address nobody answers', at: DOOR, swap: ["path === '/bring-back'", "path === '/return'"], tests: [PROGRAMS], by: 'the program that ships' },
  { what: 'the shed opens its door to every network', at: DOOR, swap: ["'127.0.0.1', resolve", "'0.0.0.0', resolve"], tests: [PROGRAMS], by: 'the program that ships' },
  { what: 'the page says nothing when something broke', at: DOOR, swap: ["response.end('Something broke in the shed.')", 'response.end()'], tests: [PROGRAMS], by: 'the program that ships' },
  { what: 'the program that ships starts another one, which only a count from outside sees', at: 'src/main.ts', add: "(await import('node:child_process')).spawnSync(process.execPath, ['-e', '0']);", tests: [PROGRAMS], by: 'the run started 3 programs' },
  { what: 'the program that ships mixes up its two folders', at: 'src/main.ts', swap: ['spoolPrinter(spool)', 'spoolPrinter(data)'], tests: [PROGRAMS], by: 'the program that ships' },
  { what: 'the demo does not move its day', at: 'sim/main.ts', swap: ["if (form.get('time'))", "if (form.get('day'))"], tests: [PROGRAMS], by: 'the demo lends a tool' },
  { what: 'a test keeps the others from running', at: LENDING, swap: ["test('what cannot be done", "test.only('what cannot be done"], tests: [LENDING], by: 'holds an "only"' },
  { what: 'a test is skipped', at: LENDING, swap: ["test('what cannot be done", "test.skip('what cannot be done"], tests: [LENDING], by: 'is skipped' },
  { what: 'a test of a contract does not say which side it runs on', at: PRINTERS, swap: ['`${side} printer: every label', '`the printer: every label'], tests: [PRINTERS], by: 'has to start with its side' },
  { what: 'a test leaves its program running', at: 'test/driver/program.ts', swap: ['program.kill(); await ended;', ''], tests: [PROGRAMS], by: 'left running' },
  { what: 'a kept answer does not see that a shared helper changed', at: 'test/kept.mjs', swap: ['.snapshot`), ...read])]', '.snapshot`)])]'], tests: [TOOLS], by: 'a caught fault is planted again' },
  { what: 'a program that nobody can see into counts as seen', at: 'test/kept.mjs', swap: ["'started' in line && ", 'false && '], tests: [TOOLS], by: 'a caught fault is planted again' },
  { what: 'the files that a test reads are not written down', at: 'test/watch.mjs', swap: ['say({ read: path });', ''], tests: [TOOLS], by: 'a caught fault is planted again' },
  { what: 'a gap is kept as if it were caught', at: 'test/planted.mjs', swap: ['if (right && !cut) keep', 'if (!cut) keep'], tests: [TOOLS], by: 'a caught fault is planted again' },
  { what: 'a command behind a shell counts as seen', at: 'test/planted.mjs', swap: ["/^node [\\w\\s./:=,{}@-]+$/.test(other ?? '')", "/\\bnode /.test(other ?? '')"], tests: [TOOLS], by: 'a caught fault is kept for another' },
  // The next two are of a stranger, who had seen neither the tests nor the law nor this list. Of their ten these got through.
  { what: 'the clock of the machine is read once, at the start', at: CLOCK, swap: ['({ now: () => new Date().toISOString() })', '{ const now = new Date().toISOString(); return { now: () => now }; }'], tests: ['test/contracts/shared/clock.test.ts'], by: 'real clock: goes on' },
  { what: 'the door does not wait for a return, so nobody hears that it was refused', at: DOOR, swap: ['? await app.bringBack(tool)', '? void app.bringBack(tool)'], tests: [PROGRAMS], by: 'the program that ships' },
  // The same stranger changed what an answer rested on, and it was still kept. One for each way that was open.
  { what: 'a folder that is copied is written down without its files', at: 'test/watch.mjs', swap: [': noteAll(pathOf(path))', ': note(pathOf(path))'], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a database that opens its file by itself goes unseen', at: 'test/watch.mjs', swap: ['if (!MODULES.has(', 'if (false && !MODULES.has('], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a fault of the law with an empty "by" does not rest on the rules', at: 'test/kept.mjs', swap: [': OF_LAWCHECK.includes(by);', ': true;'], tests: [KEPT], by: 'a fault of the law rests' },
  { what: 'the helper of a rule is not followed', at: 'test/kept.mjs', swap: ['return imports.get(path).every(follow);', 'return true;'], tests: [KEPT], by: 'a fault of the law rests' },
  { what: 'an environment value is no part of the fingerprint', at: 'test/planted.mjs', swap: ['{ ...GIVEN, PATH: undefined }', '{}'], tests: [TOOLS], by: 'a caught fault is kept for another' },
  { what: 'the tests get an environment value that nobody named', at: 'test/planted.mjs', swap: ['env: { ...GIVEN,', 'env: { ...process.env,'], tests: [TOOLS], by: 'a caught fault is kept for another' },
  { what: 'a file of values for the environment goes unseen', at: 'test/watch.mjs', swap: ["(path = '.env') => note(pathOf(path))", '() => {}'], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a command may start as many programs as it likes', at: 'test/watch.mjs', swap: ['status || Number(count > most)', 'status ?? 1'], tests: [KEPT], by: 'a command that starts more' },
  { what: 'a fault that names no test counts as a clean case', at: 'test/planted.mjs', swap: ["({ by: '', ...fault })", '({ ...fault })'], tests: [TOOLS], by: 'a caught fault is kept for another' },
  { what: 'a shell that turns into Node counts as watched', at: 'test/kept.mjs', swap: ['!(watched.has(line.pid) && /^node /.test(said(line)))', '!watched.has(line.pid)'], tests: [KEPT], by: 'what a run reaches' },
  { what: 'Node behind a shell counts as watched', at: 'test/watch.mjs', swap: ["...all.at(-1)?.shell ? ['sh -c'] : [], ", ''], tests: [KEPT], by: 'what a run reaches' },
  { what: 'an option that only the parent of the tests reads is taken for known', at: 'test/planted.mjs', swap: [' && !strange', ''], tests: [TOOLS], by: 'a caught fault is kept for another' },
  { what: 'the options in the environment reach the tests unnamed', at: 'test/planted.mjs', swap: [", GIVEN.NODE_OPTIONS ?? ''", ''], tests: [TOOLS], by: 'a caught fault is kept for another' },
  { what: 'a build that git ignores is a part of the fingerprint', at: 'test/kept.mjs', swap: ['if (files && ', 'if (!files && '], tests: [KEPT], by: 'what git ignores' },
  // What the author found by the same rule: nothing is kept that is not known.
  { what: 'a module that is not there yet is not noted', at: 'test/watch.mjs', swap: ['unsure(`the module ${name}, which is not there`); ', ''], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a link in the scratch folder hides the project behind it', at: 'test/watch.mjs', swap: ['try { note(realOf(path)); }', 'try { realOf(path); }'], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a function of the disk that nobody knows goes unseen', at: 'test/watch.mjs', swap: ['return () => unsure(`fs.${name}`);', 'return () => {};'], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a service that the run did not start counts as known', at: 'test/kept.mjs', swap: ["all('asked').filter((one) => !opened.has(one))", "all('asked').filter(() => false)"], tests: [KEPT], by: 'what a run reaches' },
  { what: 'a rule that reaches a file without an import counts as followed', at: 'test/kept.mjs', swap: [' || REACHES.test(textOf(path))', ''], tests: [KEPT], by: 'a fault of the law rests' },
  { what: 'what failed the last time does not run first', at: 'test/run.mjs', swap: ['files.filter((file) => red.includes(file))', '[]'], tests: [TOOLS], by: 'what failed the last time' },
  { what: 'a port that is real in every world is not named', at: 'test/run.mjs', swap: ['real.push(...always.map((port) => `${port} in every world`));', ''], tests: [TOOLS], by: 'what failed the last time' },
];
