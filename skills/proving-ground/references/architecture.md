# Architecture and law

The aim is one property: the whole application runs in one process with nothing real behind it. Then one simulator serves all the rest.

## A new application

Agree with the owner where to stop.

1. **Architecture and law** (this page). Copy `.lawcheck/` and `sim/pace.ts` from the example too, and fit the values at the top of `run.mjs`.
2. **Two sides for each port** (below), a contract that runs on both, a type check, and one run of the shipped program. *Enough for one user.*
3. **A world and its tests** ([simulator.md](simulator.md), [tests.md](tests.md)). *Enough for most.*
4. **On request:** [a gallery](gallery.md) of its screens; [a map](map.md) of its places; [a demo, and clickers](demo-and-clickers.md), the agents that explore it; a few browser tests; evals of a language model ([tests.md](tests.md)).

## The path says what a file is

`example/.lawcheck/law.yaml` holds this table as a law. `*` is a feature area. A new area changes nothing in the law.

| Path | What it is | May use |
|---|---|---|
| `src/*/domain/` | what the product knows and decides; pure | domain |
| `src/*/ports/<port>.ts` | what is needed from outside, as a type; one per file | domain, ports |
| `src/*/use-cases/` | one thing a person can do | domain, ports, use cases |
| `src/*/screens/*.state.ts` | what a screen shows and allows, as data | domain, states |
| `src/*/screens/` | draws the state, gives back what was pressed, decides nothing | states, screens |
| `src/*/adapters/<port>/` | the real side of one port | domain, ports, adapters |
| `src/app.ts` | the composition: the application from the ports it is given | all of the above but screens and adapters |
| `src/doors/` | how a call enters, such as HTTP | the composition, states, screens |
| `src/main.ts` | the program that ships | the composition, doors, adapters |
| `sim/ports/<area>/<port>.ts` | the simulated side of a port | domain, ports, the pace |
| `sim/real-sets.ts`, `sim/real-only.ts` | the only files of the simulator that take a real adapter | the composition, adapters |
| `sim/gallery/` | every screen in every state, drawn alone | states, screens, the simulator, worlds |

## What to hold on to

- **A port at each thing that is outside,** and nowhere else: storage, network, other programs, a model, settings. It speaks the product's language (`addLoan`), never the tool's (`query`).
- **Time and chance are outside too:** the clock, identifiers, random numbers, a limit, the pause before a second try.
- **What was settled before a wait is checked again after it.** A program reads something, waits for a disk or a person, and acts on what is no longer true. Hand what you settled to the step that acts, and let that step compare and refuse:

  ```ts
  return await store.closeLoan(loan, clock.now()) === 'closed' ? done(loan) : refuse('tool-is-in');
  ```

  The test holds the wait, changes the thing, and releases.
- **A use case returns a result or a named refusal.** Then every exception is a fault, thrown as `fault('…')`, and only the door catches it.
- **The composition is shared.** The shipped program and the simulator call the same `makeApp(ports)`. No port is optional or has a default.
- **The application never asks whether it is simulated.** What differs is handed in.
- **State apart from drawing.** What a screen shows and allows is data, checked in memory. The [gallery](gallery.md) draws it alone.

## Work that starts by itself

A reminder at six goes through the clock port: `at(moment, ring)`. The composition asks for the next moment at the start, after each ring, and when something due changes. The use case reads what is due from the stored state, so a restart loses nothing. Mark work as begun before you do it, or make sure that twice does no harm. The simulated clock stops at each due moment, rings, and waits until that work has ended.

## Two sides, one contract

The suite in `test/contracts/<area>/<port>.test.ts` runs as `contract('simulated', …)` with every run and as `contract('real', …)` with the batch, in a scratch place. When the real thing surprises you, write the case into the contract, see the simulated side fail, then teach it. The simulated side of a program or service carries a saved real answer with its day and version, private words replaced, and the contract compares the two. Put in a damaged file and a write that stops halfway: an adapter that takes a damaged file for an empty one passes everything else, then overwrites it. It must refuse.

- **The contract stands where the fake stands.** One fake for a disk and a network together drops their adapters out of the simulator. Then the contract runs on that whole part, built by the factory that ships.
- **A service on the network:** a small server on this machine proves the adapter against what you believe the service says. The same contract against the provider's test account proves the belief: `contract('provider', …)`, run only by `node test/run.mjs --provider`.
- **A large program with a state of its own,** such as version control: narrow the port to the questions the product asks, never `run(arguments)`.
- **Two programs of yours, or a page and its server,** meet in one list of all that one may send and the other takes. Both read it, and a test sends each entry.
- **No simulated side** for what is local, quick, always answers the same and is thrown away after the test. Put it on the `REAL_ONLY` list in `allowed.mjs`, and take it in through `sim/real-only.ts`.

**Run a type check beside the law.** It finds what a simulated side lacks.

## The law

The types guard the directions. Nine rules guard the rest.

| Rule | Stops |
|---|---|
| `nothing-from-outside` | a package, a Node module, `process` or `fetch` in the inner rings, the screens and the simulator |
| `time-and-chance-through-ports` | a clock, a timer, an id or a random number outside its adapter |
| `refusals-are-returned` | `throw` of anything but a `fault(…)` in the domain and the use cases |
| `faults-reach-the-door` | a `catch` that neither throws again nor says in a comment why any failure is fine there |
| `port-has-two-sides` | a port without its real side, its simulated side or a contract that runs on both |
| `app-does-not-know-the-simulator` | `isDemo`, `NODE_ENV` and their kind in what ships |
| `tests-never-wait` | a timer, a sleep, a limit in time or a look at the clock in any test |
| `tests-start-nothing` | a test of behaviour that imports anything but the test runner, or calls the network |
| `invented-only` | an address, a mailbox or a telephone number in a world or a test that could be real |

**A rule that no planted fault has tripped is not a rule yet.** `node test/planted.mjs --law` plants those of the law alone.

**The law changes first.** A new kind of file, a new rule or an exception in `rules/lib/allowed.mjs` lands alone, with its fault, before the code that needs it. Whoever writes that code leaves the law as it is. The skill [Drawing Board](https://github.com/krzysztofdudek/DrawingBoard) says how a request gets that far.

**In a project that has a law,** keep it and its names. Plant the example's faults in a copy, written for your files, and take only the rules whose faults got through. `rules/lib/project.mjs` holds the names of types and folders.

**In an old project without one,** give types to the first area only and list them under `required`. A rule that old code breaks starts as `advisory`. The number of its findings may only fall, and at zero it blocks.

In another language keep the types and rewrite the rules that read code: `lawcheck explain <file> --tree` prints the names they need.
