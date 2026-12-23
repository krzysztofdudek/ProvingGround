# The simulator

Always the real application code. Only the outside is replaced. `example/sim/` is the smallest whole one.

## Three choices that do not touch each other

| Choice | Values | In the example |
|---|---|---|
| **The world:** what is in it | a description, a seed, a first day | `sim/worlds/quiet-street.ts` |
| **The mode:** who acts, and how fast | test, demo, clickers | the factor in `sim/main.ts` |
| **The switches:** what is real | a few named sets | `sim/real-sets.ts` |

**A description** names the people, what happened before the first day, invented files they can still send, facts for a judge to look for, and how the surroundings behave. The same description, seed and first day give the same world every time. For a tool without people the world is a folder with a history, and the moves are its commands.

**Switch by resource, not by port.** "The disk" is one switch even when three ports use it. Name the few sets somebody needs.

## Rules

1. **The application makes its own starting state.** The world moves the clock back and calls the use cases, so it cannot hold a state the application would not make. When a long history takes too long that way, write the state straight in, and keep one test that makes a small world both ways and compares them.
2. **The calendar and the time an operation takes are two things.** The clock stands until a move changes it. How long printing takes is the pace: the real time times one factor, 0 in tests, small for people, 1 for the real speed.
3. **To see a state in between, hold the operation.** `hold`, act, wait for `reached`, let a second person act, `release`. This is how a test catches two people asking for one thing at once, without a race and without a wait.
4. **One set of moves.** A test, a page and a clicker all act through the same moves, and the journal records them with the seed and the first day. So a journal is already a test: play it (`node sim/main.ts play <journal>`), cut it down, paste it.
5. **Check what must always hold after every move:** nothing lost, nothing from nowhere, the same number on every screen. Such a check never calls the code it judges.
6. **No key, no production address, no real person's data.** The simulator reads no environment. A set that needs a key gets one made for it, by name, from whoever starts it.
7. **What the simulator does not know, it says.** A simulated service that gets an input nobody foresaw answers as the real one does when it does not understand, and writes the input on a list.

## Three tests every simulator needs

- **Two people at once,** with one operation held.
- **Killed halfway.** Hold each slow operation and each write in turn, leave it held, and open a new world on what was saved. Nothing is lost, nothing happens twice, and the same request works again.
- **What the last release saved opens in this one,** in a world and through the real store. Keep the store's content at each release (`node sim/main.ts save`) under `test/saved-worlds/` and never edit it. When the owner decides that old data is not read any more, test the other promise: a clear refusal, and the data untouched.

## Search with made-up lives

A program plays a hundred lives from a hundred seeds in the time of one test, and the checks after every move judge them (`sim/days.ts`). A failure prints the seed and the journal. Keep the journal as a test, because the seed makes the same life only until the generator changes. A few seeds run with every commit, and the batch gets new ones too. Plant a few faults to see which the lives find: no finding does not say that all is well.

## Traps

- One world, one process. Worlds in one process wait for each other.
- A page stamps things with the clock of its browser. In a world whose time has moved, the page's clock must move too.
- A browser keeps storage per address. Give each world its own port, and clear the storage when a world starts over.
- Write no shared simulator library before two projects have written the same thing.
