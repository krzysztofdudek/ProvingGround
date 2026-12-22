# Tests

## Make a slow suite fast

**1. Measure before you touch anything.** Time on the clock, processor time, the twenty longest tests, how many programs, browsers and databases one run starts, and in what order the files end. Write the numbers down: they are the "before".

**2. Look for these five.** Sleeping is the famous one, and often not the biggest. Your numbers say which one is yours.

| Cause | How it shows | What to do | Measured |
|---|---|---|---|
| Starting things anew | many processes; each test takes a second or more and does little | run the code inside the test process; one environment for many tests | Minions: the suite took 9 minutes and not 15 on the clock, 1608 s and not 3237 s added up over all tests. Lawcheck: 219 tests of the whole program took 435 s, 182 tests of its parts 15 s |
| Double work | the same build, install or made-up file again and again; the same suite on every version at every push | make it once per run and copy it; the full matrix only before a release | Image Studio: the same 13 made-up files were made about 45 times a run, a quarter of its processor time |
| An idle machine | one long file ends alone; cores without work | longest first; share files out by measured time, never by name; split the longest file | Minions: one part ran 34 minutes and another 20, because files were split by position |
| Waiting for time | a sleep, a fixed pause, polling | wait for the event, move the clock, hold the operation | Image Studio: 20 pauses of 0.3 s in one file; without them, and with its four screen sizes at once, 17 s became 10 s |
| A slow seat | the same command is much slower from a service or a hook than from a terminal | give the job that runs the tests normal priority | Image Studio: the same eight files took 10 to 12 s from a background service with normal priority and 34 to 42 s without it |

**3. Prove that nothing got weaker.** Plant ten or more faults, one at a time, and run the old and the new suite on each (`test/planted.mjs --tests '<command>'`). The new one catches every fault the old one caught. The number of tests has not gone down. Run the new one twenty times in a row, some of them on a busy machine.

**4. Keep it fast.** A budget of **processor time**, about three times what the run takes today, fails the run before a commit. A limit on the clock on the wall fails when the machine is busy, and people learn to ignore it. Judge idle time only in runs longer than about ten seconds; more than 15% is a fault of the suite.

Running tests inside one process shows faults that separate processes hid, such as state left behind by a neighbour. In Minions two tests failed that way. Those are findings. Fix them before you compare the times.

## What the runner and the rules of the example expect

- `node test/run.mjs` runs `test/behaviour/` and `test/contracts/`. `--all` adds `test/smoke/`, `test/browser/` and the real side of every contract.
- A test file ends in `.test.ts`. In `test/contracts/` the name of a test on the real side starts with `real `; that is how the run before a commit leaves it out. What several tests share goes into the simulator, not into a helper beside them.
- A skipped test is printed in every run, so nobody forgets it. Processor time does not see programs that a test starts, so only the run before a commit is judged by it.
- `test/planted-faults.mjs` holds one fault for each rule and each forbidden direction, one for each promise of the product, and one for each line of a contract.

## Where a test belongs

| What is checked | Where | When it runs |
|---|---|---|
| what the product does, screens' states included | in a world, in memory (`test/behaviour/`) | every commit |
| that the simulated side behaves like the real one | the port's contract, simulated side | every commit |
| the real side of a port | the same contract, real side, in a scratch place | before work is handed in; when it costs money, when that adapter changed and before a release |
| that the shipped program and the demo start and answer | a few whole runs (`test/smoke/`) | before work is handed in |
| drawing, touch, focus, the browser's storage | a small browser set (`test/browser/`) | before work is handed in |

A test that fits an upper row does not go into a lower one. A new test in the browser set names what no test in memory could see.

Deadlines belong to the runner, which cuts whatever hangs. The tests hold none.

A bug gets its test first, and the test is seen red on the old code.

## With a language model

One kind of test cannot prove all three of these, so keep them apart.

1. **The mechanics, with every commit.** The simulated model answers from recorded or written answers. Bad ones belong there too: a wrong shape, a refusal, half an answer, a tool that does not exist, an answer that is too late.
2. **The behaviour, in evals.** On the real model, on demand, never in the run before a commit. Each case runs several times, and the result is a share, such as 9 of 10.
3. **The whole, by clickers** ([clickers.md](clickers.md)).

Rules for evals:

- **The eval builds its turn with the production code:** the same prompt, tools and history. An eval with its own copy of the prompt measures the copy.
- **A result records** the commit, the day, the model that really answered (read it from the answer, not from the settings), the number of tries and the share.
- **A result counts only for the code it ran on.** Once the prompt, the tools or the code that builds the turn has changed, it reads "not measured", never green.
- **A case that can never pass is a defect of the case.** Repair it or take it out. It never stands among the red ones, because people stop reading them.
- **A strange real answer becomes a recorded one,** and from then on a test of the mechanics.
