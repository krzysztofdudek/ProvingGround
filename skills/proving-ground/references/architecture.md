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
- **Time and chance are outside too.** One `new Date()` in a use case is a test that waits or fails at midnight. The deadline of a request (`AbortSignal.timeout`) may stay in its adapter.
- **Work that starts by itself, such as a reminder at six,** goes through the clock port as well; see below.
- **A use case returns a result or a named refusal.** Then every exception is a fault, and a program can judge a run without a list of allowed errors.
- **The composition is shared.** The server and the simulator call the same `makeApp(ports)`. If they differ in anything but the ports, the simulator proves another application.
- **The application never asks whether it is simulated.** What differs is handed in from outside, the demo's mark on the page included.
- **State apart from drawing.** What a screen shows and allows is data, checked in memory. A browser then checks only drawing and touch.

## Work that starts by itself

- The clock port gets `at(moment, ring)`. The use case does everything that is due by now and reads it from the stored state, never from a list in memory, so a restart loses nothing.
- The composition asks for the next moment at the start, after each ring, and whenever something due is added or changed.
- A stop between doing and saving does the work twice. Mark it as begun before you do it, or make sure that twice does no harm.
- The simulated clock stops at each due moment in turn, rings, and waits until that work has ended. The move ends when the last one has.
- The real clock is handed its timer, as `makePace` in the example is handed `wait`, so its contract checks a moment to come without waiting for it. `setTimeout` cannot hold more than 24 days; a longer wait goes in steps.

## A port has two sides and one contract

The suite in `test/contracts/<area>/<port>.test.ts` runs as `contract('simulated', …)` with every run and as `contract('real', …)` when asked, in a scratch place. When the real thing surprises you, write the case into the contract first, see the simulated side fail, then teach it.

**A service on the network** has its real side checked twice. A small server that the test starts on this machine proves the adapter against what you believe the service says. The same contract against the provider's test account proves the belief. Call that side `contract('provider', …)`: only `node test/run.mjs --provider` runs it, with the key of the test account handed in by name, and never where a message reaches a person. Give each failure a name in the port, such as `'away'`, and a switch on the simulated side.

A port goes on the `REAL_ONLY` list in `.lawcheck/rules/lib/allowed.mjs` when a simulated side would only copy it, for example a parser that reaches nothing. The simulator then takes the real one. Each entry has a reason and the owner's yes.

## The law

The types above guard the directions. Eight rules guard the rest. They catch the usual spellings, not a determined detour: a library that reads the clock inside, or a contract whose tests check nothing, gets through.

| Rule | Stops |
|---|---|
| `nothing-from-outside` | a package, a Node module, `process`, `fetch` or an import by a computed name in the inner rings, the screens and the simulator |
| `time-and-chance-through-ports` | a clock, a timer, an id or a random number anywhere but in its adapter |
| `refusals-are-returned` | `throw` and `Promise.reject` in the domain and the use cases |
| `port-has-two-sides` | a port without its real side, its simulated side or a contract that runs on both; an adapter without a port |
| `app-does-not-know-the-simulator` | `isDemo`, `SIMULATED`, `NODE_ENV` and their kind in what ships |
| `tests-never-wait` | a timer or a sleep in any test |
| `tests-start-nothing` | a test of behaviour that imports anything but the test runner, or calls the network |
| `invented-only` | an address, a mailbox or a telephone number in a world or a test that could be real; the machine's environment in the simulator |

How to bring it in:

1. Copy `example/.lawcheck/`. A new project keeps the paths. An existing one changes them to its own folders, there and in `rules/port-has-two-sides.mjs`, and lists only the pilot area under `required`.
2. Packages the project needs in its inner rings, its screens or its tests go into `rules/lib/allowed.mjs`.
3. Ask `lawcheck explain .` how many files each type takes. A type that should have files and has none has a wrong path.
4. Write the project's faults into `test/planted-faults.mjs` and run `node test/planted.mjs`. **A rule that no planted fault has tripped is not a rule yet.**
5. Before a commit run `lawcheck check`. Before work is handed in run `lawcheck check --full --strict`: `port-has-two-sides` judges a port by other files, so a deleted simulated side shows only when every file is judged.

In another language keep the types and rewrite the rules that read the syntax tree: node names differ, and `lawcheck explain <file> --tree` prints them. `lawcheck docs languages` lists the languages whose imports it reads. Lawcheck 0.1.0 reports no use for an import written with `node:`; that is why the rules read import names from the tree.

What a law cannot see needs a test, such as that the built release holds no file of `sim/` and `test/`.
