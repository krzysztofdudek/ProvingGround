# Changelog

## 0.6.0 (2027-01-02)

### For the agent that updates

- **Why:** the line about the gallery in `AGENTS.md` or `CLAUDE.md` forbids every mock-up. The skill now allows a quick drawing for a conversation.
- **Do:** in that line replace "never in a mock-up" with "never build from a mock-up".
- **Only when:** the project has the line that begins "Before you change what people see, open the gallery".
- **Restarts:** nothing.
- **Check:** `grep -n "never in a mock-up" AGENTS.md CLAUDE.md` finds nothing.

### Added

- The gallery fails when a screen has no state at all, or none with as many things and as long names as you really have. A line with the reason lets a screen pass. The page also lists the other states to draw, from an empty screen to an open menu.
- A program asks five questions of every state, such as whether words overlap or touch an edge. Distances come from one short scale, and the law refuses others.
- The simulator takes each choice of each tool once to its finished result. A page and its server read one list of what may be sent.
- A list of what the simulator cannot show, with the real run for each. A promise about privacy, money or loss is walked once from the real source to the end.
- The simulated side of a program or service carries a saved real answer, with its day and version and with private words replaced.
- Each run of a test or a script has its own home, settings, port, folder and limit on memory. It ends what it started, also after an error.
- For a product with few places and many moments the map page suggests a table of moments.

### Changed

- Only whoever lands a batch writes the map anew. Written on branches, the file conflicted in nearly every merge. The page also says how to split a walk that takes too long.
- A quick drawing may serve a conversation. Nothing is built from it.
- Somebody who did not build a new gallery looks at every picture of it. Until now they saw only the pairs that differed.
- The gallery is drawn in the browser engine that people use.
- Speed is compared in pairs, old and new, on a quiet computer. A ratio of two times is no limit for a test either.
- After a merge the agent compares the number of tests with the run before.

### Fixed

- The example's tests handed your real home folder to the programs they start.

### Removed

- The advice to ask again, with each batch, for the answers saved for the gallery. The contract compares them now.

## 0.5.0 (2027-01-02)

### Added

- A page about a map: one text, made from your code, that says which places your product has and where each action leads. The agent proves it by a walk in the simulator, and compares it before and after a change. The page has a part for command-line tools and processes, which I have not tried.

### Changed

- Whoever judges the pictures of the gallery also reads the words and looks for sentences that contradict each other. After repairs somebody other than the builder opens the changed pictures again.
- The agent also draws the gallery with real answers, when the screen shows what another program sends.
- When many pictures differ on purpose, the agent makes the same change on the old side and compares again, to see that nothing else has moved.

### Fixed

- The gallery page told the agent to leave out the engine. The real core belongs in the gallery, on its simulated outside.
- The gallery page asked for a new type in every law but the example's. A law that has room for a tool beside the tests needs none.

## 0.4.0 (2026-12-30)

### Added

- A page about a gallery: a small program that shows your real screens in every state, without the rest of the application. The agent shapes a new look there and makes no mock-up. It compares all states before and after, and somebody who did not build the change judges them. The page covers web pages, Electron, native applications, phones and terminals.
- The example's law has a type `gallery` for `sim/gallery/`. Copy it into your `law.yaml` if you want a gallery. Nothing else in your project has to change.

### Changed

- The skill also opens when you ask for a new or changed look.
- The agent compares looks between two commits drawn on one computer. The skill used to tell it to keep a picture and compare with that.

## 0.3.0 (2026-12-27)

### Before you upgrade

- Put this line into the file your agents read, `AGENTS.md` or `CLAUDE.md`: "Before you speed up, mend, move or take away a test, plant a fault or touch the simulator, open the skill proving-ground. Say so in every order that hands such work on." Without it agents opened the skill mostly when an order told them to.

Your project keeps the files it copied from the example, and they go on working. To take the new ones:

- Copy all of `test/*.mjs` but your own `planted-faults.mjs`. `test/watch.mjs` and `test/proved.mjs` are new.
- Set the values at the top of `test/run.mjs` again. `PROGRAMS_MOST` is now a list: how many programs each test file may start, with those that these start in turn. `node test/run.mjs <file>` says the number of one file in its `REPORT` line. `BUDGET_MS` is gone.
- Name each test you skip in `MAY_SKIP`, with the reason. Any other skipped test fails the run.
- Copy `.lawcheck/rules/tests-never-wait.mjs`. It now finds a limit in time that a test sets for itself. Run `lawcheck check --full` when you are done.
- If a script or a pipeline of yours reads how `test/planted.mjs` ended: 0 means that every fault was caught, 3 that it found a gap, and 1 that it could not judge. Its lines now say `caught`, `GAP` and `LOST`.

### Added

- `node test/planted.mjs` remembers that all faults were caught. It plants none until a file that matters, the command, or the version of Node.js or Lawcheck changes. `--again` plants them anyway, for a release. Files that cannot matter, such as documents, go on the list `CANNOT_MATTER` in `planted-faults.mjs`.
- `node test/planted.mjs --since <commit>` plants only the faults that your change touches.
- `node test/proved.mjs -- <command>` remembers in the same way for a program of your own that plants faults. It is one file, and needs only Node.js and git.
- An order for somebody who has not seen your tests, to plant ten faults in the places that authors miss. `node test/planted.mjs --from <file>` plants their list.
- What to do with a red test: when the test follows the request, when the code is wrong, and what the agent asks you before it touches the test.
- `node test/watch.mjs <command>` prints which programs a test command starts and how often, for any project on Node.js. With `--most <n>` it fails when there are more.
- What failed the last time runs first. The rest waits until it is green, or runs with `--on`.
- Each run ends with one line that starts with `REPORT`. The one of the tests says what was real. The agent copies it into the pull request, the card or the commit message, and gives you its numbers in a plain sentence.
- A rule for the application: what was settled before a wait is checked again after it.
- The example's contract for storage has new cases, among them a damaged file and a write that stops halfway.

### Changed

- How to make a slow suite fast now stands on the first page. Agents had not opened the page it was on. The work ends when both the seconds and the number of started programs are down.
- The skill says when to plant faults: while you build, only those that your change touches; the whole set once for a batch, and once more before a release.
- The example plants 119 faults and no longer 94, so its first run takes longer. On one computer it took 16 seconds, and the one of 0.2.0 took 8. A second run with nothing changed took 0.2 seconds. After a change in one use case `--since` planted 14 faults in 1.7 seconds.
- The limit on processor time is gone, because the same tests took twice as much on another, full computer. The number of started programs is the one limit left, and it is counted from outside. Code that moves from a program of its own into the test makes it smaller.
- When the same tests can run on the finished program and inside the test, both ways stay.
- The runner cuts a hanging test after two minutes. It was 20 seconds, and a busy machine reached that with good tests.
- The pages an agent reads have 5,000 words together, down from 7,000.

### Fixed

- In the example, a tool that came back twice could end the newer loan of somebody else, and a tool added twice at the same moment was there twice.
- A planted fault of the application without `by` was shown as missed when a test had caught it. Now whatever goes red has caught it.
- The line that says what was real left out ports that are real in every world, and programs that were started by a program of the tests.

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
