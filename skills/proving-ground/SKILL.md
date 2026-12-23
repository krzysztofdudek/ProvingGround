---
name: proving-ground
description: Use before you speed up, mend, weaken or take away a test, plant faults, or set up tests or a simulator. For a suite that is slow, flaky or full of sleeps; a test that went red after a change; an application that has to run with nothing real behind it, for tests, a demo or exploring agents; tests around a language model. Not for one more unit test in a suite that is fine.
---

# Proving Ground

One simulator runs the real application code in an invented world, for the tests, the demo and the exploring agents. Only what lies outside is replaced: the disk, the network, the clock, other people's services.

**The rule above the others: a test never waits.**

If neither `AGENTS.md` nor `CLAUDE.md` of the project names `proving-ground`, add this and tell the owner:

> Before you speed up, mend, move or take away a test, plant a fault or touch the simulator, open the skill proving-ground. Say so in every order that hands such work on.

`example/`, beside this file, is a small application built this way; `test/…` below means its files. It needs Node 24, git and Lawcheck (`npm i -g lawcheck`).

## Choose the way in

| You have | Do this |
|---|---|
| A slow suite, or a red test | The section of that name below, and stop there. |
| An application that exists | Plant ten faults where it saves, where two people can meet and where errors are caught. Mend first what costs people something, then a red or flaky suite, then what no test saw, then slow tests. One area at a time. |
| A new application | The last steps on this page. |
| A script, a command, a small library | The rules and planted faults. A port only for what really is outside. No worlds. |

## Make a slow suite fast

**1. Measure before you change anything:** the seconds of the run, its ten longest tests, and the programs it starts. On Node, `node <folder of this file>/example/test/watch.mjs <the test command>` counts them.

**2. Find the largest cause.**

| You see | Do |
|---|---|
| Hundreds of started programs | the ladder below |
| The same build, install or made-up file again and again | make it once per run, copy it for each test |
| One long file ends alone while cores stand idle | run the longest first, split that file |
| A test takes a while and uses little processor | it waits: a sleep, or a limit in the code it runs. Hand that in, like the clock |

**3. Go down the ladder.** Time one typical test

1. with the finished program, as now;
2. with the same code called inside the test, the disk and the tools still real;
3. with one real thing less, the slowest first. Then the next.

**Stop when the seconds are gone.** What is local, quick and always answers the same stays real.

Step 2 needs one door: a function that takes the arguments, environment, folder, input, output and ports, and gives back the exit code. The shipped program and the tests both call it, and one switch runs the same tests both ways. In one project 33 tests went from 128 started programs to 2 and from 18 seconds of processor time to 5, with no test edited or taken away.

**4. Prove that nothing got weaker.** Plant the same faults against the old way and the new: `node test/planted.mjs --tests '<command>'`. The new way catches all that the old one caught and is green twenty times in a row. Put one fault into the lines around the door, which only the slow way runs. That is why the slow way stays in the batch.

**5. Keep it fast** with a limit on started programs, counted from outside the tests (`PROGRAMS_MOST` in `test/run.mjs`). A limit in seconds fails on a busy machine, in processor seconds too: the same tests have taken twice as many.

## Planted faults

Break a copy of the project on purpose, one fault at a time, and see whether a test or the law notices. `planted.mjs` plants the list in `planted-faults.mjs`; it needs `kept.mjs`, `places.mjs` and `watch.mjs` beside it. With another runner than `test/run.mjs` add `--tests '<command>'`.

| When | What runs |
|---|---|
| While you build | the faults your change touches: `node test/planted.mjs --since <commit you started from>` |
| Before a batch of finished changes goes in | the whole set, once: `node test/planted.mjs` |
| Before a release | all of them anew: `node test/planted.mjs --again` |

**A caught fault does not run again until something it rests on has changed:** the code it breaks, the test that must catch it, or any helper, simulator file or tool in between. The script keeps a fingerprint of all that the run read, and when it cannot tell, the fault runs. Prove a script of your own: a change in a shared helper has to wake the faults that rest on it.

**Enough of your own** is one for each rule of the law, one for each promise a test guards, and one for each line that joins two parts. After that, only a fault of a new kind.

**A few from somebody else are worth more than dozens of yours.** One law caught all 81 faults of its author and none of 10 from a stranger, who looked in other places. When an area's tests or law are new, give the code and this order to a fresh agent or person who sees no test, law or list of yours:

> Plant ten mistakes that a builder in a hurry could make and that would hurt somebody: in the lines that join parts, on the way to the outside (disk, network, other programs), with two things at once, and with a stop halfway. Let one settle something, wait, and act on what is no longer true. Write them into `theirs.mjs` as `export const APPLICATION = [{ what: '…', at: '<file>', swap: ['<text that stands once there>', '<new text>'], by: '' }]`.

Then run `node test/planted.mjs --from theirs.mjs`. Nobody to give it to? Ask whoever gave you the work.

**A caught fault is a good result,** and the run ends with 0. It ends with 3 for a gap: write the test or the rule, and keep the fault. With 1 it could not judge.

## When a test goes red

1. **Did the request itself change the behaviour this test protects?** Then the test follows it, as strict as before. Quote the words of the request in your report.
2. **Otherwise the code is wrong.** Mend the code.
3. **Red only sometimes:** find what it races with ([tests.md](references/tests.md)). A longer limit hides it.

Never weaken, skip or take away a test without asking the person. Ask about the behaviour: "Two people can now borrow the same drill. Should they?" Until they answer, the test stays red.

## Rules for every test

1. **Wait for an event, never for time.** The application says it is done, the test moves the clock, or the test holds an operation and releases it. No test passes or fails by the clock on the wall.
2. **Check behaviour in memory, in one process.** Start a program, a browser or a database only to check that thing itself.
3. **While you build, run what your change touches,** what failed last first. Whoever puts a batch together runs everything, once.
4. **A bug gets its test first,** seen red on the old code.

## A new application

Agree with the owner where to stop.

1. **Architecture and law** ([architecture.md](references/architecture.md)). Everything outside sits behind a port, the clock too. What was settled before a wait is checked again after it.
2. **Two sides for each port** (same page), a contract that runs on both, a type check, and one run of the shipped program. *Enough for one user.*
3. **A world and its tests** ([simulator.md](references/simulator.md), [tests.md](references/tests.md)). *Enough for most.*
4. **On request:** [a demo, and clickers](references/demo-and-clickers.md), the agents that explore it; a few browser tests; evals of a language model ([tests.md](references/tests.md)).

## Ask the owner first

- to make a test check less, move it out of the run before a commit, or raise a limit;
- to bring a law to a project without one, or to loosen or waive a rule. A law never changes to fit the code at hand;
- to use something real that costs money or reaches a person.

## Report

Copy the `REPORT` line of each run as printed. The one of the tests says what was real; without it, write nothing about that. Then the numbers before and after, the gaps, and what you did not check.
