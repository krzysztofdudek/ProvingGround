# The simulator

Always the real application code. Only the outside is replaced. `example/sim/` is the smallest whole one.

## Three choices that do not touch each other

| Choice | Values | In the example |
|---|---|---|
| **The world:** what is in it | a description, a seed, a first day | `sim/worlds/quiet-street.ts` |
| **The mode:** who acts, and how fast | test, demo, clickers | the factor in `sim/main.ts` |
| **The switches:** what is real | a few named sets | `sim/real-sets.ts` |

**A description** names the people, what happened before the first day, a shelf of invented files they can still send, facts planted for a judge to look for, and how the surroundings behave. The same description, seed and first day give the same world every time.

For a tool without people the world is a folder with a history, and the moves are its commands and somebody's edits in between.

**Switch by resource, not by port.** "The disk" is one switch even when three ports use it; half a real disk proves nothing. Name the few sets somebody needs. Every combination of switches is a system nobody runs.

**Every result opens with what was real:** "Real: store, printer. Simulated: clock." The example makes that line from the ports the world was given, and `run.mjs` from the names of the tests that ran. Never write it by hand.

## Rules

1. **The application makes its own starting state.** The world moves the clock back and calls the use cases, so it cannot hold a state the application would not make. When a long history takes too long that way, write the state straight in, let the application's own checks open it, and keep one test that makes a small world both ways and compares them.
2. **The calendar and the time an operation takes are two things.** The clock stands until a move changes it. How long printing takes is the pace: the time on the real machine times one factor. The factor is 0 in tests, small for people and clickers, 1 for the real speed.
3. **To see a state in between, hold the operation.** `hold`, act, wait for `reached`, look or let a second person act, `release`. This is how a test catches two people asking for one thing at the same moment, without a race and without a wait. When the action calls nothing slow, let the simulated store's write take the pace.
4. **One set of moves.** A test, a page and a clicker all act through the same moves, and the journal records them with the world's seed and first day. So a journal is already a test: play it to see the fault again (`node sim/main.ts play <journal>`), cut it down, paste it. When something else happens while an operation runs, the journal must hold where it ended too; the example writes that as a hold and a release.
5. **Check what must always hold after every move:** nothing lost, nothing from nowhere, nothing in two places, the same number on every screen. Such a check reads what happened and never calls the code it judges, nor a note the simulated side wrote about itself. Until a planted fault has tripped it, it proves nothing.
6. **The demo is the same application** behind the same door. On the way out the simulator adds the controls and what left the application, such as the messages it would have sent. People may get it with the product, to try it: as a program of its own that writes only to folders of its own.
7. **No key and no production address.** The simulator reads no environment. A set that needs a key gets one made for it, by name, from whoever starts it.
8. **What the simulator does not know, it says.** A simulated model or service that gets an input nobody foresaw answers as the real one does when it does not understand, and writes the input on a list. The list shows what to teach it next.

## Three tests every simulator needs

- **Two people at once,** with one operation held.
- **Killed halfway.** Hold each slow operation and each write in turn, leave it held, and open a new world on what was saved. Nothing is lost, nothing happens twice, and the same request works again.
- **What the last release saved opens in this one,** in a world and through the real store. Keep the store's content at each release (`node sim/main.ts save`) under `test/saved-worlds/` and never edit it. Begin with the first version in which somebody keeps data; before that the format is free. When the owner decides that old data is not read any more, test the other promise: a clear refusal, and the data untouched.

## Search with made-up lives

A program plays a hundred lives from a hundred seeds in the time of one test, and the checks after every move judge them. `sim/days.ts` in the example makes them.

- A failure prints the seed and the journal. Cut the journal down and keep it as a test: the seed makes the same life only until the generator changes.
- A few seeds run with every commit. The batch gets many, and some that nobody has played before.
- An application that decides from evidence (is this one event or two?) gets the evidence and never the truth. One property judges it: when it is wrong, it has asked or said so.
- **No finding does not say that all is well.** Look for what a person can do and the generator cannot make, and plant a few faults to see which ones it finds.

## Traps

- A page stamps things with the clock of its browser. In a world whose time has moved, the page's clock must move too.
- A browser keeps storage per address. Two worlds on one address share it, so give each world its own port, and clear the storage when a world starts over.
- One world, one process. Worlds in one process wait for each other.
- A demo with an empty first screen shows nothing. Start it in the middle of a life: something late, something open, something just done.

Do not make a shared simulator library. Two projects must first have written the same thing.
