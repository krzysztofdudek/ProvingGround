---
name: proving-ground
description: Use when a project needs tests that are fast and can be trusted, or one simulator for its tests, its demo and exploring agents. Triggers - setting up tests, end-to-end tests, a simulator, a demo on invented data or clicker testers; a test suite that is slow, flaky or full of sleeps; designing an application so it can run with nothing real behind it (ports and adapters, simulated services, a movable clock); testing an application that calls a language model. Also "przyspiesz testy", "poligon", "symulator", "zmyślony świat", "demo do klikania", "klikacze". Not for writing one more unit test in a suite that is fine.
---

# Proving Ground

One simulator runs the real application code in an invented world. The tests, the demo and the exploring agents all use it. Only what lies outside the application is replaced: the disk, the network, the clock, other people's services.

**The rule above the others: a test never waits.**

`example/`, beside this file, is a small working application built this way, with its law, its simulator, its tests and its planted faults. Read it before you build. From the folder of this file:

```
node example/test/run.mjs       the tests, with where the time went
node example/test/planted.mjs   every planted fault is caught, every clean case is left alone
```

It needs Node 24, git, and Lawcheck for the law (`npm i -g lawcheck`).

A new project copies `.lawcheck/`, `sim/pace.ts` and `test/*.mjs`, fits the values at the top of `run.mjs`, and writes its own faults into `planted-faults.mjs`. `run.mjs` runs the tests of `node --test`; with another runner or language write its like. Its world and its simulated sides are its own; the example shows their shape.

## Choose the way in

| You have | Do this |
|---|---|
| A slow or flaky suite, and nobody asked for more | Only [references/tests.md](references/tests.md), "Make a slow suite fast". |
| An existing application | [references/existing.md](references/existing.md): measure, pick one area, leave the rest alone. Never a rewrite. |
| A new application | The steps below, from the first. Stop at the first "enough" that fits. |
| A small tool: a script, a command or a library that decides little and never runs by itself | The seven rules below. A port with two sides only for what really is outside. No worlds, no demo, no clickers. |

## Seven rules for every test

1. **Wait for an event, never for time.** The application says it is done, the test moves the clock, or an operation is held halfway and the test releases it. No sleeping, no polling with a pause.
2. **Check behaviour in one process, in memory.** Start a program, a browser or a database only where that thing itself is being checked.
3. **Nothing twice.** One build per run, one environment for many tests, made-up material made once. While you build, run the tests your change touches. Whoever puts a batch of finished changes together runs everything, once, and what fails goes back to the change that caused it.
4. **Use the whole machine.** Independent tests, all cores, the longest first. On a computer that others use too, one heavy run at a time.
5. **Measure first.** Every run says the time per part, the longest tests, which ones stood still and how many programs they started. A budget of processor time and one of programs fail a run that grows.
6. **Never faster by dropping or weakening a test.** Proof: the fast suite catches the same planted faults as the slow one.
7. **A flaky test is a defect.** Find what it races with. A longer timeout hides it. A second try, alone, may tell a race from a break, but the run stays red.

## The steps

In this order. Each is finished when its "done when" holds, and the project is better off even if it stops there.

1. **Architecture and law** ([references/architecture.md](references/architecture.md)). The path of a file says what it is and what it may use. Everything outside sits behind a port, the clock included. One composition builds the application for the server and for the simulator.
   Done when `lawcheck check --full --strict` reports nothing but what step 2 brings: a second side for each port, and a simulator.
2. **Simulated sides and contracts** (same file). Each port gets a simulated side, and one suite that runs on both sides.
   Add one run of the shipped program from outside; nothing else checks its doors and its `main`.
   Done when the law reports nothing and catches every fault planted for it, the whole application runs with nothing real, and the contracts and that one run pass.
   *Enough for a small application with one user.*
3. **A world and its tests** ([references/simulator.md](references/simulator.md), [references/tests.md](references/tests.md)). A world is a description, a seed and a first day. The tests act through the same moves that the journal records.
   Done when the tests of behaviour run with every commit in seconds, a played-back journal gives the same state, and the planted faults of the application are caught.
   *Enough for most applications.*
4. **The demo** (same simulator, slower). Done when a person can click through a rich world and move its time.
5. **A small browser set.** Done when each test in it checks something that no test in memory can see.
6. **With a language model:** evals beside the tests ([references/tests.md](references/tests.md), last part).
7. **Clickers** ([references/clickers.md](references/clickers.md)). Done when one round has ended with a short list, and each finding is a test, a fix or set aside with a reason.

## Ask the owner of the project first

- to take a test away, skip it, make it check less, move it out of the run before a commit, or raise a budget;
- to bring a law to a project without one, or a rule that old code breaks;
- to loosen a rule of the law, waive it, or add to the exceptions in `allowed.mjs`;
- to put something real into a world when it costs money or reaches a person;
- to go on past the "enough" you agreed on.

## Never

- A production address, a key of the machine, or a real person's data in a world or a test.
- A question in the application's code whether it is simulated.
- A law changed to fit the code at hand. It changes first and alone, with its planted fault.
- A rewrite of the simulator or the tests in the same change as the code they guard. A test may call the code in a new way; it asserts something else only when the product's promise changed.
- A claim that something is faster or safer without the numbers before and after.

## Report

Open every result with one line that says what was real. Then the numbers: tests, seconds on the clock, seconds of processor time, the longest test, planted faults caught out of planted. Then what you did not check.
