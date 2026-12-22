// The faults that test/planted.mjs plants, one at a time. Rewrite both lists for the project: for the law one fault per
// rule and per forbidden direction, for the application one per promise of the product and one per line of a contract.
//
// `add` puts lines at the end of a file or makes a new one, `swap` replaces a text that must be there, `drop` removes
// the file, `files` writes several, `rename` renames a word in every file of `within`.

const LEND = 'src/shed/use-cases/lend-tool.ts';
const SHED = 'src/shed/domain/shed.ts';
const BOARD = 'src/shed/screens/board.ts';
const STORE = 'src/shed/adapters/store/file.ts';
const LENDING = 'test/behaviour/shed/lending.test.ts';
const CONTRACT = 'test/contracts/shed/store.test.ts';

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
  { what: 'a refusal is thrown', at: LEND, swap: ["return refuse('no-such-tool')", "throw new Error('no such tool')"], by: 'refusals-are-returned' },
  { what: 'a refusal is a rejected promise', at: LEND, swap: ["return refuse('no-such-tool')", "return Promise.reject(new Error('no such tool'))"], by: 'refusals-are-returned' },
  { what: 'a new port with nothing behind it', at: 'src/shed/ports/mail.ts', add: 'export type Mail = { send(to: string): Promise<void> };', by: 'port-has-two-sides' },
  { what: 'a port loses its simulated side', at: 'sim/ports/shed/printer.ts', drop: true, seen: 'src/shed/ports/printer.ts', by: 'port-has-two-sides' },
  { what: 'an adapter without a port', at: 'src/shed/adapters/mail/smtp.ts', add: 'export const mail = {};', by: 'port-has-two-sides' },
  { what: 'a contract that runs on one side only', at: CONTRACT, swap: ["contract('real', async (t) => fileStore(await folderFor(t)));", "/* contract('real', async (t) => fileStore(await folderFor(t))); */"], by: 'port-has-two-sides' },
  { what: 'an adapter asks whether it is simulated', at: STORE, add: "export const quiet = process.env.SIMULATED === 'yes';", by: 'app-does-not-know-the-simulator' },
  { what: 'a screen knows of a demo', at: BOARD, add: "export const mark = (options: { demo: boolean }) => options.demo ? '!' : '';", by: 'app-does-not-know-the-simulator' },
  { what: 'a test of behaviour sleeps', at: LENDING, add: 'await new Promise((resolve) => setTimeout(resolve, 50));', by: 'tests-never-wait' },
  { what: 'a test sleeps under another name', at: LENDING, add: 'const later = setTimeout;', by: 'tests-never-wait' },
  { what: 'a test of the whole program sleeps', at: 'test/smoke/programs.test.ts', add: "import { setTimeout as pause } from 'node:timers/promises';", by: 'tests-never-wait' },
  { what: 'a test sleeps in a shell', at: CONTRACT, add: "import { execSync } from 'node:child_process';\nexecSync('sleep 1');", by: 'tests-never-wait' },
  { what: 'a test of behaviour starts a program', at: LENDING, add: "import { execFileSync } from 'node:child_process';", by: 'tests-start-nothing' },
  { what: 'a test of behaviour calls the network', at: LENDING, add: "await fetch('http://127.0.0.1:4600');", by: 'tests-start-nothing' },
  { what: 'a world names an address that could be real', at: 'sim/worlds/quiet-street.ts', add: "export const printer = 'https://print.a-shed-nobody-registered.com/jobs';", by: 'invented-only' },
  { what: 'a world names a machine of a private network', at: 'sim/worlds/quiet-street.ts', add: "export const printer = '10.1.2.3:9100';", by: 'invented-only' },
  { what: 'a world holds a telephone number that could be real', at: 'sim/worlds/quiet-street.ts', add: "export const mira = '+999 555 010 020';", by: 'invented-only' },
  { what: 'the demo takes a key of the machine', at: 'sim/real-sets.ts', add: 'export const KEY = process.env.PRINTER_KEY;', by: 'invented-only' },
  { what: 'nothing: the project as it is' },
  { what: 'nothing: a new feature area, with no word of it in the law', files: {
    'src/keys/domain/key.ts': 'export type Key = { hook: string };\nexport const simulateCost = (days: number) => Math.max(1, days);',
    'src/keys/ports/lock.ts': "import type { Key } from '../domain/key.ts';\nexport type Lock = { open(key: Key): Promise<'open' | 'stuck'> };",
    'src/keys/adapters/lock/door.ts': "import { connect } from 'node:net';\nimport type { Lock } from '../../ports/lock.ts';\nexport const doorLock = (port: number): Lock => ({ open: ({ hook }) => new Promise((resolve) => { connect(port).once('error', () => resolve('stuck')).end(hook, () => resolve('open')); }) });",
    'src/keys/use-cases/open-shed.ts': "import type { Lock } from '../ports/lock.ts';\nexport const openShed = (lock: Lock, document: { hook: string }) => lock.open(document);",
    'src/keys/screens/hook.state.ts': "import type { Key } from '../domain/key.ts';\nexport const hookOf = ({ hook }: Key) => /key/.test(hook) ? `the latest contest key hangs on ${hook}` : 'http://www.w3.org/2000/svg';",
    'sim/ports/keys/lock.ts': "import type { Lock } from '../../../src/keys/ports/lock.ts';\nexport const easyLock = (): Lock => ({ open: async () => 'open' });",
    'test/contracts/keys/lock.test.ts': "import assert from 'node:assert/strict';\nimport test from 'node:test';\nimport { easyLock } from '../../../sim/ports/keys/lock.ts';\nimport { doorLock } from '../../../src/keys/adapters/lock/door.ts';\nimport type { Lock } from '../../../src/keys/ports/lock.ts';\nfunction contract(side: string, make: () => Lock) {\n  test(`${side} lock: answers`, async () => { assert.ok(await make().open({ hook: 'one' })); });\n}\n[1].forEach(() => {\n  contract('simulated', easyLock);\n  contract('real', () => doorLock(1));\n});",
  } },
  { what: 'nothing: a port on the real-only list, with a reason', files: {
    'src/shed/ports/barcode.ts': 'export type Barcode = { draw(text: string): string };',
    'src/shed/adapters/barcode/bars.ts': "import type { Barcode } from '../../ports/barcode.ts';\nexport const bars: Barcode = { draw: (text) => text.replace(/./g, '|') };",
  }, at: '.lawcheck/rules/lib/allowed.mjs', swap: ['REAL_ONLY = {}', "REAL_ONLY = { 'shed/barcode': 'draws in memory and reaches nothing' }"] },
];

/** `by` is a part of the name of a test that must fail. */
export const APPLICATION = [
  { what: 'the answer of the store is ignored', at: LEND, swap: ["return await store.addLoan(loan) === 'added' ? done(loan) : refuse('tool-is-out');", 'await store.addLoan(loan); return done(loan);'], by: 'two people ask for one tool' },
  { what: 'a tool is late on its last day', at: SHED, swap: ['loan.due.slice(0, 10) < now.slice(0, 10)', 'loan.due < now'], by: 'a tool turns late' },
  { what: 'a missing printer is not noticed', at: LEND, swap: ["=== 'away'", "=== 'broken' as string"], by: 'without the printer' },
  { what: 'a name is put on the page as it is', at: BOARD, swap: ['<b>${plain(tool)}</b>', '<b>${tool}</b>'], by: 'a name that holds a tag' },
  { what: 'a field of the saved state gets another name', rename: ['due', 'backBy'], within: ['src', 'sim', 'test/contracts'], by: 'a world saved by version 0.1.0' },
  { what: 'the file of the store gets another shape', at: STORE, swap: ["JSON.parse(await readFile(path, 'utf8'))", "JSON.parse(await readFile(path, 'utf8')).shed"], by: 'real store: opens the file that version 0.1.0 saved' },
  { what: 'the real store lends one tool twice', at: STORE, swap: ["if (openLoan(shed, loan.tool)) return 'tool-is-out';", ''], by: 'real store: of two loans' },
  { what: 'the real store forgets to take turns', at: STORE, swap: ['last.then(work, work)', 'work()'], by: 'real store: of two loans' },
  { what: 'coming back rewrites the days of older loans', at: STORE, swap: ['loan.tool === tool && !loan.back', 'loan.tool === tool'], by: 'real store: a tool goes out' },
  { what: 'the simulated store lends one tool twice', at: 'sim/ports/shed/store.ts', swap: ["if (openLoan(shed, loan.tool)) return 'tool-is-out';", ''], by: 'simulated store: of two loans' },
  { what: 'one label writes over another', at: 'src/shed/adapters/printer/spool.ts', swap: ["{ flag: 'wx' }", '{}'], by: 'real printer: two labels' },
  { what: 'the journal forgets what overlapped', at: 'sim/world.ts', swap: ["journal.push({ release: 'printer' });", ''], by: 'moves that overlapped' },
  { what: 'the page sends a loan to an address nobody answers', at: 'src/doors/http.ts', swap: ["path === '/lend'", "path === '/borrow'"], by: 'the program that ships' },
  { what: 'the demo does not move its day', at: 'sim/main.ts', swap: ["if (form.get('time'))", "if (form.get('day'))"], by: 'the demo says' },
  { what: 'nothing: the project as it is' },
];
