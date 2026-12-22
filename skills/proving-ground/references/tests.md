# Tests

## Make a slow suite fast

**1. Measure before you touch anything.** Time on the clock, processor time, the twenty longest tests, how many programs, browsers and databases one run starts, and in what order the files end. `time <command>` counts the work of the programs a test started too, except of one that was killed together with its helpers, as browsers are. Write the numbers down: they are the "before".

**2. Look for these five.** Sleeping is the famous one, and often not the biggest.

| Cause | How it shows | What to do |
|---|---|---|
| Starting things anew | many processes; each test takes a second or more and does little | run the code inside the test process, at first still with the real disk; one environment for many tests; a repository or a database made once per run, its folder copied for each test |
| Double work | the same build, install or made-up file again and again; a hook repeats what has just passed | make it once per run and copy it; keep a passed run under the hash of the clean file tree and the versions it ran on, so that the next one finds it; the full matrix of versions only before a release |
| An idle machine | one long file ends alone; cores without work; the same command is slower from a service or a hook than from a terminal | longest first, shared out by measured time; split the longest file; normal priority for the job |
| Waiting for time | a sleep, a fixed pause, polling; time on the clock far above processor time | see "Waiting nobody wrote into the test" |
| Something left running | the tests are over and the file does not end | a test ends what it started and waits for its end; the run fails when something is left |

A run cannot end before its longest file, nor before its work divided by its places. Sort and split only while it is far above both.

**3. Prove that nothing got weaker.** Plant ten or more faults, one at a time, and run the old and the new suite on each (`test/planted.mjs --tests '<command>'`; with `{files}` in the command only the test files a fault names are asked, where both suites have the same ones). The new one catches every fault the old one caught, and the number of tests has not gone down. Run the new one twenty times in a row, some of them on a busy machine.

**4. Keep it fast.** Two budgets fail a run: **processor time**, about three times what the run takes today, because a busy machine moves it a little, and the **number of programs** it starts, because processor time does not see their work. A limit on the clock on the wall fails when the machine is busy, and people learn to ignore it. Idle time says where to look and fails nothing: another program on the machine and one a test started look the same.

Tests in one process show faults that separate processes hid, such as state left behind by a neighbour. Those are findings. Fix them before you compare the times.

## Waiting nobody wrote into the test

A rule finds a timer in a test. It does not find these:

- **A limit or a pause in the code under test,** which the test sits out. Hand it in, like the clock. An old loop that rests between two looks gets one function in the clock port, `wait(condition, until)`, and the simulated clock wakes it when it moves. `run.mjs` fails when the tests in memory of one file stand still for a fifth of a second together, and names the longest. A test that started a program is named and not judged.
- **Proof that something does not happen.** Cause a later thing that must come after it, wait for that, then look: a mark sent behind the event, a second look that the other side reports, the late answer held and released.
- **An event nobody announces,** or one that somebody else's program sometimes forgets: the end of a process that is not your child, the end of a scroll. Beside the event read a state you can see yourself. Only one helper in `test/driver/` may look again and again. Its limit is shorter than the runner's, and it says what it waited for and what it saw last.

All other deadlines belong to the runner, which cuts whatever hangs.

**A flaky test that will not fail for you:** run it twenty times, half of them on a busy machine. Then force each race you suspect: hold one side, or answer late. When nothing shows it, keep the whole output of the next red run, and say that the cause is not known.

## What the runner and the rules of the example expect

- `node test/run.mjs` runs `test/behaviour/` and the simulated side of `test/contracts/`. `--all` adds `test/smoke/`, `test/browser/`, the real side of every contract, and the law over every file. With file names it runs only those, a contract on both sides.
- A test file ends in `.test.ts`. In `test/contracts/` the name of a test starts with its side and its port, as `real store: …`. That is how the run before a commit leaves the real side out, and all a run knows of what was real. What several tests share goes into the simulator; what drives a program or a browser goes into `test/driver/`.
- `test/planted-faults.mjs` holds one fault for each rule and each forbidden direction, one for each promise of the product, one for each line of a contract, one for each invariant, and a few in the lines that join the parts. Each fault of the application names the test files that should see it, and only they run. Every run says when a fault no longer finds its text.

## Where a test belongs

| What is checked | Where | When it runs |
|---|---|---|
| what the product does, screens' states included | in a world, in memory (`test/behaviour/`) | every commit |
| that the simulated side behaves like the real one | the port's contract, simulated side | every commit |
| the real side of a port | the same contract, real side, in a scratch place | when its adapter changed, and with the batch; when it costs money, before a release instead |
| that the shipped program and the demo start and answer | a few whole runs (`test/smoke/`) | with the batch |
| drawing, touch, focus, the browser's storage | a small browser set (`test/browser/`) | with the batch |
| what a real model does; what clickers find | `test/evals/`, `test/clickers/` | when somebody asks |

A test that fits an upper row does not go into a lower one. A new test in the browser set names what no test in memory could see.

**The batch** is the finished changes that go in together; it may be one. Whoever puts them together runs everything once, on past the first failure, because one failure hides the next. Then each failed file runs on each change alone. It goes back to the change it fails on. When it passes on each alone, the changes disagree with each other, and that is the finding.

**Several operating systems** are no matrix of versions. Many faults show on one system only, so each system you promise gets the batch. A page brings its own font, or every measure differs. What the runner asks the system stands in one place, with an answer for each. A test that cannot run there is printed as skipped, never as passed.

**Looks.** Compare a drawing with a kept picture, and a layout as text: the box and the computed style of every element. First compare a thing with itself; until two runs over the same code agree, the comparison says nothing.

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
