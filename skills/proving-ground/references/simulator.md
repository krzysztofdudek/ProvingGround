# The simulator

The real application code; only the outside is replaced.

## Three choices that do not touch each other

| Choice | Values | In the example |
|---|---|---|
| **The world:** what is in it | a description, a seed, a first day | `sim/worlds/quiet-street.ts` |
| **The mode:** who acts, and how fast | test, gallery, demo, clickers | the factor in `sim/main.ts` |
| **The switches:** what is real | a few named sets | `sim/real-sets.ts` |

**A description** names the people, what happened before the first day, invented files they can still send, facts for a judge to look for, and how the surroundings behave. For a tool the world is a folder with a history, and the moves are commands.

**Switch by resource, not by port.** "The disk" is one switch even when three ports use it.

## Rules

1. **The application makes its own starting state.** The world moves the clock back and calls the use cases, so it cannot hold a state the application would not make. If that takes too long, write the state straight in, and let one test compare both ways on a small world.
2. **The calendar and the time an operation takes are two things.** The clock stands until a move changes it. How long printing takes is the pace: the real time times a factor, 0 in tests.
3. **To see a state in between, hold the operation.** `hold`, act, wait for `reached`, let a second person act, `release`.
4. **One set of moves.** A test, a page and a clicker all act through the same moves, and the journal records them with the seed and the first day. So a journal is a test: play it (`node sim/main.ts play <journal>`), cut it down, paste it.
5. **Check what must always hold after every move:** nothing lost, nothing from nowhere, the same number on every screen. Such a check never calls the code it judges.
6. **No key, no production address, no real person's data.** The simulator reads no environment. A set that needs a key gets one made for it from whoever starts it.
7. **What the simulator does not know, it says.** An input nobody foresaw gets the answer the real service gives when it does not understand, and goes on a list.

## Four tests every simulator needs

- **Every choice, to its finished result.** Take each choice of each tool once, start the job, and look at what came out. The choices come from [the one list](architecture.md#two-sides-one-contract).
- **Two people at once,** with one operation held.
- **Killed halfway.** Hold each slow operation and each write in turn, and open a new world on what was saved. Nothing is lost, nothing happens twice, and the same request works again.
- **What the last release saved opens in this one,** in a world and through the real store. Keep the store's content at each release (`node sim/main.ts save`) under `test/saved-worlds/` and never edit it.

## What it cannot show

Keep this list in the project, and do the real run when that part or its version changes:

| Hidden | The real run |
|---|---|
| what somebody else's program does unasked: sends, writes, leaves running | one job with it, its network and folders watched |
| how long and how much memory real work takes | the largest real job, with a limit |
| whether a promise about privacy, money or loss holds | once, from the real source to the end |
| the device's keyboard, windows, touch, second screen, screen reader | by hand |

## Search with made-up lives

A program plays a hundred lives from a hundred seeds, and the checks after every move judge them (`sim/days.ts`). Keep the journal of a failure as a test: the seed makes the same life only until the generator changes.

## Traps

- One world, one process.
- The page's clock must move with the world's.
- A browser keeps storage per address: give each world its own port, and clear it when a world starts over.
