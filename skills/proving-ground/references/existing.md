# An existing project

Find out by measurement what hurts, mend that in one area, and stop. Nothing of the example is copied before something shows that it is missing here.

This page, [tests.md](tests.md) and the table of rules in [architecture.md](architecture.md) are enough to say what comes first. Read the rest when the work on an area begins.

## 1. Measure, and change nothing

| Question | How to find out |
|---|---|
| What is broken already? | Read the places where the program saves, where two people can meet, and where an error is caught. Try in a copy what looks doubtful. |
| Where do the seconds go? | Sort the tests by what they do: start your own program, start a browser, call the code with the real disk and tools, or stay in memory. Add up each group's time, and count the programs one run starts. |
| What waits? | Put each test file's time on the clock beside its processor time. A file far above it waits, or a program it started does. A file that takes the same time in every run, busy machine or not, waits. |
| What does nobody notice? | Plant ten faults, one at a time, in a copy: some in the decisions, some in the lines that join the parts, some in the fakes. Run the tests that should see each. |
| What does your law let through? | If the project has a law, plant the example's faults in a copy, written for your files. |

No share of time shows what the first and the fourth question find.

## 2. What comes first

Take the first line that fits. Work in a file that somebody else is changing goes to them.

| You found | First |
|---|---|
| a defect that costs people something | Its test, seen red, and the repair. |
| a red or flaky suite, a second try that hides one, a wait, a program left running | Mend it where it stands, by [tests.md](tests.md). A limit inside a program that the tests start needs the one door below. |
| planted faults that no test saw | A test or a contract there, before anything gets faster. A fake that nobody compares with the real thing comes before the rest. |
| most time goes into starting your own program | Give it one door, below. |
| most time goes into a browser | Move what the page decides out of what draws it, one screen at a time. |
| none of these | Stop. Say so with the numbers. |

**Reckon the gain first.** A group's share is not what you can save. Count the tests in it that would really move: a test of layout stays in the browser, a test of a signal stays with the program.

**One door into the program.** The entry point becomes a function that takes its arguments, its environment, its folder, its input and output, and its ports, and gives back the exit code. The program that ships calls it, and so does a test, in its own process and still with the real disk and the real tools. Where all tests start the program through one helper, only the helper changes, and the same tests can still run the shipped program when asked.

**A ladder before any simulated side.** Take one typical operation and measure its processor time as the shipped program, then inside the test with everything real, then with one real thing after another answered from a recording. Each step says what a simulated side could save at best. What is local, fast, always answers the same and is thrown away after the test stays real. In the one project that tried this, the first step saved the most, and a large simulated side was no longer worth writing.

## 3. One area as a pilot

Choose one that nobody else is changing, whose decisions stand in one place, whose tests you can name, and that can move before anything shared does. Write down the number under which you stop. Then go in changes that land one by one:

1. Plant the area's faults in the old code and note which ones the old tests catch.
2. Hand in what is outside, or move the decisions out. Only calls change in the tests, no assertion.
3. Add the fast tests and the contract. They catch every fault that the old ones caught, at its new place.
4. Take the old tests away, if the owner says yes.

Compare the area's own test files before and after, in processor time, three runs each. The whole suite moves more between two runs than a small pilot saves.

## 4. The law of an old project

**With a law:** keep it, and keep its names. Take from the example only the rules whose faults got through, each with that fault. Enter them in a copy first, write your types and folders into `rules/lib/project.mjs`, and read what `lawcheck try <rule>` finds. `node test/planted.mjs --law` plants their faults, whatever runs your tests. A rule that finds nothing today still stops tomorrow's fault. One that mostly finds what is no fault stays out.

**Without one:** ask the owner whether to have one. Then copy the example's, give types to the pilot's folders and list only those under `required`.

- **Old code breaks the new rule:** it starts as `advisory` and judges everything from the first day. The number of its findings may only fall, and at zero the rule blocks.
- **Old rules without a planted fault:** list them. The list may only get shorter.
- **A parent type with a wide path** takes a stray file too, and then `untyped-file` says nothing. Give each type only its own files.

## 5. Leave alone

- **What tests from outside say,** through the command line, the addresses or the page. They name nothing of the code, so they are the proof while you take it apart. One door may change how they reach the program, never what they ask and expect. A few keep starting the shipped program.
- **Refusals that are thrown,** when they are of one named kind and one door answers them. The aim is met: everything else is a fault. Add that kind to `THROWN` in `allowed.mjs`.
- **Tests that make random sequences** and cut down a failure. They are a journal already. Let them drive the world.
- **The real disk,** when the product's promise is about real files.
- **A clock or a random id** that no test waits for or fails by.
- **The product's own names and folders.** The example's are an example.
