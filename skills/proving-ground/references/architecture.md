# Architecture and law

The aim is one property: the whole application runs in one process with nothing real behind it. Everything here serves that.

## The path says what a file is

`example/.lawcheck/law.yaml` holds this table as a law. `*` is a feature area. A new area is a new folder and changes nothing in the law.

| Path | What it is | May use |
|---|---|---|
| `src/*/domain/` | what the product knows and decides; pure | domain |
| `src/*/ports/<port>.ts` | what is needed from outside, as a type; one per file | domain, ports |
| `src/*/use-cases/` | one thing a person can do | domain, ports, use cases |
| `src/*/screens/*.state.ts` | what a screen shows and allows, as data | domain, states |
| `src/*/screens/` | draws the state, decides nothing | states, screens |
| `src/*/adapters/<port>/` | the real side of one port | domain, ports, adapters |
| `src/app.ts` | the composition: the application from the ports it is given | all of the above but screens and adapters |
| `src/doors/` | how a call enters, such as HTTP | the composition, states, screens |
| `src/main.ts` | the program that ships | the composition, doors, adapters |
| `sim/ports/<area>/<port>.ts` | the simulated side of a port | domain, ports, the pace |
| `sim/real-sets.ts` | the only file of the simulator that may take a real adapter | the composition, adapters |

## What to hold on to

- **Put a port at each thing that is outside,** and nowhere else: storage, network, other programs, the model, the clock, identifiers, random numbers, settings. A port speaks the product's language (`addLoan`), never the tool's (`query`).
- **Time and chance are outside too.** One `new Date()` in a use case is a test that waits or fails at midnight. So are a limit, the pause before a second try and the rest between two looks: hand them in, and give an adapter that needs them the clock port. The deadline of a request (`AbortSignal.timeout`) may stay in its adapter, with its length handed in.
- **A use case returns a result or a named refusal.** Then every exception is a fault, and a program can judge a run without a list of allowed errors. What only a defect or a damaged record can cause is thrown as `fault('…')`, and nobody but the door catches it.
- **The composition is shared.** The server and the simulator call the same `makeApp(ports)`. If they differ in anything but the ports, the simulator proves another application. No port is optional and none has a default: what is left out does nothing, and nobody hears of it.
- **The application never asks whether it is simulated.** What differs is handed in from outside.
- **State apart from drawing.** What a screen shows and allows is data, checked in memory. A browser then checks only drawing and touch.

## Work that starts by itself

- A reminder at six goes through the clock port, which gets `at(moment, ring)`. The use case does everything that is due by now and reads it from the stored state, never from a list in memory, so a restart loses nothing.
- The composition asks for the next moment at the start, after each ring, and whenever something due is added or changed.
- A stop between doing and saving does the work twice. Mark it as begun before you do it, or make sure that twice does no harm.
- The simulated clock stops at each due moment in turn, rings, and waits until that work has ended. The move ends when the last one has.
- The real clock is handed its timer, as `makePace` in the example is handed `wait`, so its contract does not wait. `setTimeout` cannot hold more than 24 days; a longer wait goes in steps.

## A port has two sides and one contract

The suite in `test/contracts/<area>/<port>.test.ts` runs as `contract('simulated', …)` with every run and as `contract('real', …)` when asked, in a scratch place. When the real thing surprises you, write the case into the contract first, see the simulated side fail, then teach it.

**The contract stands exactly where the fake stands.** One fake for a whole part, such as a disk and a network together, drops the part's adapters and their wiring out of the simulator, and no rule sees it. Then the contract runs on the whole part: the real one built by the factory that ships, over a temporary folder and a small server on this machine.

**A service on the network** has its real side checked twice. A small server that the test starts on this machine proves the adapter against what you believe the service says. The same contract against the provider's test account proves the belief. Call that side `contract('provider', …)`: only `node test/run.mjs --provider` runs it, with the key of the test account handed in by name, and never where a message reaches a person. Give each failure a name in the port, such as `'away'`, and a switch on the simulated side.

**A large program with a state of its own,** such as version control: nobody writes it a second time. Narrow the port to the questions the product asks, never `run(arguments)`. The simulated side answers them from a small state, and the contract also runs on states made up from a seed.

**Two programs of yours,** also in two languages, meet in a protocol, and that is a port too. One file of example messages, written and read by the tests of both, is its contract.

A port goes on the `REAL_ONLY` list in `.lawcheck/rules/lib/allowed.mjs` when a simulated side would only copy it, for example a parser that reaches nothing, or when the real one is local, fast, always answers the same and is thrown away after the test. The simulator then takes the real one, through `sim/real-only.ts`, and that file may hold no other.

## The law

The types above guard the directions. Nine rules guard the rest. They catch the usual spellings, not a determined detour. A library that reads the clock inside gets through, and so do a contract whose tests check nothing, `const p = performance`, a date formatted without a date, `.then(ok, () => undefined)`, and every `fetch` in a file that calls a parameter `fetch`. Where the system can close the network for a run, do that too; it holds where a rule only reads.

| Rule | Stops |
|---|---|
| `nothing-from-outside` | a package, a Node module, `process`, `fetch` or an import by a computed name in the inner rings, the screens and the simulator |
| `time-and-chance-through-ports` | a clock, a timer, an id or a random number anywhere but in its adapter |
| `refusals-are-returned` | `throw` of anything but a `fault(…)`, and `Promise.reject`, in the domain and the use cases |
| `faults-reach-the-door` | a `catch` that neither throws again nor says in a comment why any failure is fine there |
| `port-has-two-sides` | a port without its real side, its simulated side or a contract that runs on both; an adapter without a port; a real side in the simulator that is not on its list |
| `app-does-not-know-the-simulator` | `isDemo`, `SIMULATED`, `NODE_ENV`, the simulator's folder and their kind in what ships |
| `tests-never-wait` | a timer, a sleep or a look at the clock in any test, also in text sent to a browser or a shell |
| `tests-start-nothing` | a test of behaviour that imports anything but the test runner, or calls the network |
| `invented-only` | an address, a mailbox or a telephone number in a world or a test that could be real; the machine's environment in the simulator |

How to bring it into a new project ([existing.md](existing.md) says how an old one gets it):

1. Copy `example/.lawcheck/` and keep the paths.
2. Ask `lawcheck explain .` how many files each type takes. A type that should have files and has none has a wrong path.
3. Write the project's faults into `test/planted-faults.mjs` and run `node test/planted.mjs`. **A rule that no planted fault has tripped is not a rule yet.**
4. Before a commit run `lawcheck check`. `node test/run.mjs --all` runs it over every file, with `--full --strict`: `port-has-two-sides` judges a port by other files, so a deleted simulated side shows only there.

**The law changes first.** A new kind of file, a new rule or an exception in `rules/lib/allowed.mjs` lands alone, with its fault in `test/planted-faults.mjs`, before the code that needs it. Whoever writes that code leaves the law as it is. The skill [Drawing Board](https://github.com/krzysztofdudek/DrawingBoard) says how a request gets that far, and has the rule that keeps two areas apart: this law lets a use case take another area's port.

In another language keep the types and rewrite the rules that read the syntax tree: node names differ, and `lawcheck explain <file> --tree` prints them. `lawcheck docs languages` lists the languages whose imports it reads. Lawcheck 0.1.0 reports no use for an import written with `node:`; that is why the rules read import names from the tree.

What a law cannot see needs a test, such as that the built release holds no file of `sim/` and `test/` that you did not mean to ship.
