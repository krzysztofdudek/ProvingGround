# Tests

How to make a slow suite fast, when to plant faults and what to do with a red test stand in [SKILL.md](../SKILL.md). This page has the rest.

## Waiting nobody wrote into the test

The law finds a timer in a test. It does not find these:

- **A limit or a pause in the code under test,** which the test sits out. Hand it in, like the clock. An old loop that rests between two looks gets one function in the clock port, `wait(condition, until)`, and the simulated clock wakes it. `run.mjs` fails when the tests in memory of one file stand still, and names the longest.
- **Proof that something does not happen.** Cause a later thing that must come after it, wait for that, then look: a mark sent behind the event, or the late answer held and released.
- **An event nobody announces,** such as the end of a process that is not your child. Read a state you can see yourself. Only one helper in `test/driver/` may look again and again. It says what it waited for and what it saw last.
- **A run that does not end after its last test.** Something is left running. A test ends what it started and waits for its end; `run.mjs` names what is left.

A limit that ends what hangs belongs to the runner alone. It lies far above any test, because a busy machine can make one ten times slower.

**A flaky test that will not fail for you:** run it twenty times, half of them on a busy machine. Then force each race you suspect: hold one side, or answer late. When nothing shows it, keep the whole output of the next red run, and say that the cause is not known. A second try, alone, may tell a race from a break. The run stays red.

**Tests in one process** show what separate processes hid, such as state left behind by a neighbour. Those are findings.

## Where a test belongs

| What is checked | Where | When it runs |
|---|---|---|
| what the product does, the states of its screens included | in a world, in memory (`test/behaviour/`) | every commit |
| that the simulated side behaves like the real one | the contract, simulated side (`test/contracts/`) | every commit |
| the real side of a port | the same contract, real side | when its adapter changed, and with the batch |
| that the shipped program and the demo start and answer | a few whole runs (`test/smoke/`) | with the batch |
| drawing, touch, focus, the browser's storage | a small browser set (`test/browser/`) | with the batch |
| what a real model does; what clickers find | `test/evals/`, `test/clickers/` | when somebody asks |

A test that fits an upper row does not go into a lower one.

**The batch** is the finished changes that go in together; it may be one. `node test/run.mjs --all` runs everything for it, the law included. Then each failed file runs on each change alone and goes back to the change it fails on. When it fails on every one, look at what they all stand on. When it passes on each, the changes disagree with each other.

**Several operating systems:** each system you promise gets the batch, because many faults show on one only. A test that cannot run there is printed as skipped.

**Looks.** Compare a drawing with a kept picture, and a layout as text: the box and the computed style of every element. Until two runs over the same code agree, the comparison says nothing.

## What the runner expects

- A test file ends in `.test.ts`. In `test/contracts/` a test's name starts with its side and its port, as `real store: …`. From that the run knows what was real.
- What failed last runs first, and the rest only once it is green. `--on` runs everything all the same.
- A skipped test fails the run until `MAY_SKIP` in `run.mjs` names it, with the reason and who allowed it.
- `PROGRAMS_MOST` says how many programs each test file may start. A file that is not in it starts none.
- Each planted fault of the application names the test files that should see it, and only they run. Its `by` is a part of the name of the test that must go red. A fault without test files wakes with every change.
- A rule with `scope: project` cannot be judged by a planted fault yet, because the script asks Lawcheck about one file.

## What a planted fault rests on

`planted.mjs` watches every Node program of a run, down to the ones that the tests start. A caught fault is kept with a fingerprint of the files they read, of the environment, and of the versions of Node and Lawcheck. Where one thing is not certain, nothing is kept: the fault runs again the next time, and the last lines say why. That happens to a run that

- started a program nobody can see into, such as a browser, git or a shell. Name the harmless ones in `READS_NOTHING` in `planted-faults.mjs`, each with its reason;
- read a file outside the project, or asked a service that it did not start itself;
- used a part of Node that the watch does not know, such as `node:sqlite`, or tried to load a module that is not there;
- was cut, because it did not end;
- went through `--tests`, unless the command is one `node` program without quotes, a star or an option that the script does not know.

**The tests get `PATH`, `HOME` and what `ENVIRONMENT` in the same file names,** and no other value of the environment. When they are red before any fault is planted, look there first.

The answers lie in the project's git folder, which all its working copies share. `--again` asks everything anew. Use it when something changed that the fingerprint does not hold: a harmless program, a setting of the machine, the date.

**A script of your own** that keeps answers has to prove itself: a change in a shared helper wakes every fault that rests on it.

## With a language model

One kind of test cannot prove all three of these, so keep them apart.

1. **The mechanics, with every commit.** The simulated model gives recorded or written answers. Bad ones belong there too: a wrong shape, a refusal, half an answer, a tool that does not exist, an answer that is too late.
2. **The behaviour, in evals.** On the real model, on demand. Each case runs several times, and the result is a share, such as 9 of 10.
3. **The whole, by clickers** ([demo-and-clickers.md](demo-and-clickers.md)).

Rules for evals:

- **The eval builds its turn with the production code:** the same prompt, tools and history. An eval with its own copy of the prompt measures the copy.
- **A result records** the commit, the day, the model that really answered (read it from the answer), the number of tries and the share. Once the prompt, the tools or the code that builds the turn has changed, it reads "not measured".
- **A case that can never pass is a defect of the case.** Repair it or take it out.
- **A strange real answer becomes a recorded one,** and from then on a test of the mechanics.
