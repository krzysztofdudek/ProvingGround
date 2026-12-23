# Changelog

## Unreleased

### Before you upgrade

- Put this line into the file your agents read, `AGENTS.md` or `CLAUDE.md`: "Before you speed up, mend, move or take away a test, plant a fault or touch the simulator, open the skill proving-ground. Say so in every order that hands such work on." Without it agents opened the skill only when an order told them to.

Your project keeps the files it copied from the example, and they go on working. To take the new ones:

- Copy all of `test/*.mjs` but your own `planted-faults.mjs`. `test/watch.mjs` and `test/kept.mjs` are new.
- In `.lawcheck/rules/` take the new `lib/taken.mjs` and the changes in `lib/tree.mjs`, `port-has-two-sides.mjs`, `refusals-are-returned.mjs` and `tests-never-wait.mjs`. Where you changed one of these yourself, carry ours over by hand. A rule of your own that imports `takenFrom` takes it from `lib/taken.mjs` now.
- `tests-never-wait` now finds a limit in time that a test sets for itself. Run `lawcheck check --full` when you are done.
- Set the values at the top of `test/run.mjs` again. `PROGRAMS_MOST` is now a list: how many programs each test file may start, with those that these start in turn. `node test/run.mjs <file>` says the number of one file in its `REPORT` line. `BUDGET_MS` is gone.
- Name each test you skip in `MAY_SKIP`, with the reason. Any other skipped test fails the run.
- If a script or a pipeline of yours reads how `test/planted.mjs` ended: 0 means that every fault was caught, 3 that it found a gap, and 1 that it could not judge. Its lines now say `caught`, `GAP` and `LOST`.
- If your tests start git or another program that is not Node.js, export `READS_NOTHING` from your `planted-faults.mjs`, as the example does. Until the program is on that list, faults caught by those tests are planted every time.
- While faults are planted, the tests get `PATH`, `HOME` and no other value of the environment. If yours need more, export their names from `planted-faults.mjs` as `ENVIRONMENT`.

### Added

- A caught fault is planted again only when something it rests on has changed: the code it breaks, its test, or any other file that the run read. Where the script cannot tell what a run rested on, it keeps nothing and prints why. In the example the second run plants none of the 126 faults.
- `node test/planted.mjs --since <commit>` plants only the faults that your change touches. `--again` plants all of them anew, for a release.
- An order for somebody who has not seen your tests, to plant ten faults in the places that authors miss. `node test/planted.mjs --from <file>` plants their list.
- What to do with a red test: when the test follows the request, when the code is wrong, and what the agent asks you before it touches the test.
- `node test/watch.mjs <command>` prints which programs a test command starts and how often, for any project on Node.js. With `--most <n>` it fails when there are more.
- What failed the last time runs first. The rest waits until it is green, or runs with `--on`.
- Each run ends with one line that starts with `REPORT`. The one of the tests says what was real.
- A rule for the application: what was settled before a wait is checked again after it.
- The example's contract for storage has three new cases: a damaged file, a write that stops halfway, and a tool added twice.

### Changed

- How to make a slow suite fast now stands on the first page. Agents had not opened the page it was on.
- The limit on processor time is gone, because the same tests took twice as much on another, full computer. The number of started programs is the one limit left, and it is counted from outside. Code that moves from a program of its own into the test makes it smaller.
- When the same tests can run on the finished program and inside the test, both ways stay.
- A planted fault of the application without `by` is caught by whatever goes red. Before, it counted as a clean case, so the answer was the wrong way round.
- The runner cuts a hanging test after two minutes. It was 20 seconds, and a busy machine reached that with good tests.
- The pages an agent reads have 5,000 words together, down from 7,000.

### Fixed

- In the example, a tool that came back twice could end the newer loan of somebody else.
- The line that says what was real left out ports that are real in every world, and the programs that the tests started.

### Removed

- The page about existing projects. What agents need from it is on the first page and in the page about architecture.
- The page about clickers. A shorter one covers the demo and the clickers.
- The Polish phrases in the description. If you write to your agent in another language and it does not open the skill, name the skill in your request.

## 0.2.0 (2026-12-22)

### Before you upgrade

Your project keeps the files it copied from the example, and they go on working. To take the new ones:

- Copy `.lawcheck/rules/` and `test/run.mjs`, `test/reporter.mjs`, `test/places.mjs` and `test/planted.mjs`. Put your own entries back into `rules/lib/allowed.mjs`. Paths you had changed in `rules/port-has-two-sides.mjs` now stand in `rules/lib/project.mjs`.
- In `law.yaml` add the rule `faults-reach-the-door` and list it under `domain`, `use-case`, `adapter` and `composition`. Take the types `simulator`, `real-only`, `driver` and `on-demand` from the example. Let `contract` and `whole-test` use `driver`.
- Set the values at the top of `test/run.mjs` again. `PROGRAMS_MOST` is new: how many programs your tests may start. `REAL_IN_ALL` is gone.
- Start the name of each test in a contract with its side and its port, as in `real store: …`.
- Name in each fault of the application the test files that should see it, as `tests: ['test/…']`. Without them the whole suite runs for that fault.
- The law finds more than before. Run `lawcheck check --full` when you are done.

### Added

- A page for existing projects: what to measure, what to do first, how a law comes to old code and what to leave alone.
- `test/run.mjs` fails when tests in memory stand still, also when the pause is in the code they run. It fails when a test leaves a program running, when the tests start too many, and when a forgotten `only` keeps others from running.
- `node test/run.mjs <test file>…` runs only those files. `--jobs <n>` uses fewer cores.
- `node test/planted.mjs <part of a path>` plants only the faults of that place, and `--law` only those of the law.
- The rule `faults-reach-the-door` finds a `catch` that swallows a fault.
- The example plays a hundred made-up lives in one test. In another it stops the application in the middle of its work.
- `allowed.mjs` has lists for real addresses and for words like "demo" that belong to your product, each with a reason.

### Changed

- The full run happens once for a batch of finished changes. What fails goes back to the change that caused it.
- `node test/run.mjs --all` also runs the law over every file.
- The demo no longer has to say on the page that it is simulated.
- You keep a saved state from the first version in which somebody has data.
- `test/run.mjs` runs the tests in a time zone far from UTC. A day taken from the machine's zone shows there.
- A long idle time no longer fails a run. Other programs on the machine caused it too.
- `test/planted.mjs` makes a few copies of your project and no longer one for each fault. It stops when the project is red before any fault is planted, and it cuts a fault that never ends.

### Fixed

- The rule against `throw` also refused real faults. `throw fault('…')` is allowed now.
- Two rules found nothing when the simulator was in another folder than `sim/`.
- The law let through `Temporal.Now`, `globalThis['setTimeout']`, a loop on `Date.now()`, a start of the program `sleep`, a timer in text sent to a browser, `import { env } from 'node:process'`, and a contract whose real side was the simulated one.
- A test of behaviour could not use a port from the `REAL_ONLY` list.
- Imports that end in `.js` or in nothing were reported as a missing side of a port.
- `test/run.mjs` did not name the failed test inside a `describe`, and kept its tests running when you stopped it.
- The line that says what was real was written by hand. It now comes from the names of the tests.

## 0.1.0 (2026-12-22)

First version: the skill, its example application, and plugins for Claude Code, GitHub Copilot CLI, OpenAI Codex, Cursor and Google Antigravity.
