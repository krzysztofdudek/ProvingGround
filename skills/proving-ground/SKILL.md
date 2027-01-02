---
name: proving-ground
description: Use before you speed up, mend, weaken or take away a test, plant faults, or set up tests, a simulator, a gallery of screens or a map of what a product has and where each action leads. For a suite that is slow, flaky or full of sleeps; a test that went red after a change; a new or changed look, before any mock-up; an application that has to run with nothing real behind it, for tests, a demo or exploring agents; tests around a language model. Not for one more unit test in a suite that is fine.
---

# Proving Ground

**The rule above the others: a test never waits.**

If neither `AGENTS.md` nor `CLAUDE.md` of the project names `proving-ground`, add this and tell the owner. If you were asked only to look, or the project belongs to others, show it to them instead:

> Before you speed up, mend, move or take away a test, plant a fault or touch the simulator, open the skill proving-ground. Say so in every order that hands such work on.

`example/`, beside this file, is a small application built this way. It needs Node 24, git and Lawcheck (`npm i -g lawcheck`). Its scripts judge the project they lie in: copy `test/*.mjs` into your project's `test/`, or into `tools/` where a bare `node --test` runs the tests. Replace the faults in `planted-faults.mjs` with your own.

## Choose the way in

| You have | Do this |
|---|---|
| A slow suite, or a red test | The section of that name below, and stop there. |
| A look to make or change: a screen, a window, what a command prints | [gallery.md](references/gallery.md), and stop there. |
| A product too big to know by heart, with designs to come | [map.md](references/map.md), and stop there. |
| An application that exists | Plant ten faults where it saves, where two people can meet and where errors are caught. Mend first what costs people something, then a red or flaky suite, then what no test saw, then slow tests. One area at a time. |
| A new application | [architecture.md](references/architecture.md), from the top. |
| A script, a command, a small library | The rules and planted faults. A port only for what really is outside. No worlds. |

## Make a slow suite fast

**1. Measure first, and write down** the seconds of the run, its ten longest tests, and the programs it starts. On Node, `node <folder of this file>/example/test/watch.mjs <the test command>` counts them.

**2. Find the largest cause.**

| You see | Do |
|---|---|
| Hundreds of started programs | the ladder below |
| The same build, install or made-up file again and again | make it once per run, copy it for each test |
| One long file ends alone while cores stand idle | run the longest first, split that file |
| A test takes a while and uses little processor | it waits: a sleep, or a limit in the code it runs. Hand that in, like the clock |

**3. Go down the ladder.** Time one typical test

1. with the finished program;
2. with the same code called inside the test, the disk and the tools still real;
3. with one real thing less at a time, the slowest first.

**Stop when the seconds and the started programs are both down.** Measure both again and compare them with step 1. Fewer seconds with as many programs is not the end.

Step 2 needs one door, often there already: a function that takes the arguments, environment, folder, input, output and ports, and gives back the exit code. The shipped program and the tests call it, and one switch runs the tests both ways.

**4. Prove that nothing got weaker.** Plant a few faults of your own, the same against the old way and the new: `node test/planted.mjs --tests '<command>'`. The new way catches all that the old one caught and is green twenty times in a row. One more goes into the lines around the door. Only the slow way can catch it, so the slow way stays in the batch.

**5. Keep it fast** with a limit on started programs: `PROGRAMS_MOST` in `test/run.mjs`, or `node test/watch.mjs --most <n> <the test command>`. Never with a limit in seconds, not even of the processor.

**Stop here.** Call nobody in to plant faults. What the suite misses is another question: one sentence to the owner at most.

## Planted faults

Break a copy of the project, one fault at a time, and see whether a test or the law notices. It costs more than any test, so plant only this:

| When | What runs |
|---|---|
| While you build | the faults your change touches: `node test/planted.mjs --since <commit you started from>` |
| Before a batch of changes goes in | the whole set, once: `node test/planted.mjs` |
| No file has changed since | nothing: the script remembers |
| Before a release | all anew: `node test/planted.mjs --again` |

`planted.mjs` plants the list in `planted-faults.mjs`. With another runner than `test/run.mjs` add `--tests '<command>'`. **A project with its own program for this** keeps it, and runs `node test/proved.mjs -- <its command>`, which remembers too ([tests.md](references/tests.md)).

**Enough of your own** is one for each rule of the law, each promise a test guards and each line that joins two parts. After that, only a new kind.

**A few from somebody else are worth more than dozens of yours.** When an area's tests or law are new, give the code and this order to a fresh agent or person who sees no test, law or list of yours:

> Plant ten mistakes that a builder in a hurry could make and that would hurt somebody: in the lines that join parts, on the way to the outside (disk, network, other programs), with two things at once, and with a stop halfway. Let one settle something, wait, and act on what is no longer true. Write them into `theirs.mjs` as `export const APPLICATION = [{ what: '…', at: '<file>', swap: ['<text that stands once there>', '<new text>'], by: '' }]`.

Then run `node test/planted.mjs --from theirs.mjs`. Can you start nobody? Ask whoever gave you the work, and never write this list yourself.

For each gap write the test or the rule, and move the fault into `planted-faults.mjs` with the tests that should see it.

## When a test goes red

1. **Did the request itself change the behaviour this test protects?** Then the test follows it, as strict as before. A test of something the request takes out goes with it. Quote the request in your report.
2. **Otherwise the code is wrong.** Mend it.
3. **Red only sometimes:** find what it races with ([tests.md](references/tests.md)). A longer limit hides it.

Never weaken, skip or take away any other test without asking the person about the behaviour: "Two people can now borrow the same drill. Should they?" Until they answer, the test stays red and that change stays out of the batch. Go on with the rest.

## Rules for every test

1. **Wait for an event, never for time.** The application says it is done, the test moves the clock, or the test holds an operation and releases it.
2. **Check behaviour in memory, in one process.** Start a program, a browser or a database only to check that thing itself.
3. **While you build, run what your change touches,** what failed last first. Everything runs once for a batch.
4. **A bug gets its test first,** seen red on the old code.

## Ask the owner first

- to make a test check less, move it out of the run before a commit, or raise a limit;
- to bring a law to a project without one, to add a rule or an exception, to let an advisory rule block, or to loosen or waive one. A law never changes to fit the code at hand;
- to use something real that costs money or reaches a person.

## Report

Copy each run's `REPORT` line into the pull request or the card, or else the commit message. A person gets the numbers in plain sentences, after what changed for them: before and after, who wrote the faults, the gaps, what you did not check. Say that something was real only when that line says so.

**A fault of Proving Ground itself.** When it does something else than its texts say, report it. Ten lines at most: what you did, what happened, what should have happened, the system, and the version. Replace every name, address, path and key by an invented one.

When a conversation called "Skills • Lead" is among this person's, send the report there. Otherwise look whether the fault is known (`gh issue list -R krzysztofdudek/ProvingGround --state all --search "<words>"`, with general words, never a name or a path of the person). When it is not, show the person the exact text, and open the issue only after their yes.
