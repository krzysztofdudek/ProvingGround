# Changelog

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
