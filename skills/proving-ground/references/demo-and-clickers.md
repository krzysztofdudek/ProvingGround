# The demo and the clickers

Both are the simulator, slower. They need a world and its moves first ([simulator.md](simulator.md)), and somebody who asked for them.

## The demo

`node sim/main.ts demo` opens a world in the browser. It is the same application behind the same door. On the way out the simulator adds the controls that move time, and shows what left the application, such as the messages it would have sent.

- Start it in the middle of a life: something late, something open, something just done. An empty first screen shows nothing.
- People may get it with the product, to try it. Then it is a program of its own that writes only to folders of its own.
- It is done when a person can click through a rich world and move its time.

## Clickers

Clickers are agents that use the application as people do, each in a world of its own. They look for what nobody thought to write a test for. They never run before a commit, and they never replace the owner's own click through the demo.

**Each gets**

- a person with a reason to come and a mood: "You are on a bus, one hand free. Lend the ladder to your neighbour, then find out what is late";
- a device, and a limit of moves;
- one tool, the driver: `look`, `tap <n>`, `type <n> <text>`, `send <file>`, `back`, `scroll`, `note`, `done`. Each call makes one move and answers with the new screen as text, its controls numbered by the names a screen reader would say.

Nothing else: no code, no journal, no address to open, no hint of what you suspect. The example has no driver; write it for your screens.

**A round**

1. Three to five clickers on a cheap, fast model, with different people, goals, devices and seeds. Two of them share one world.
2. After every move a program checks what must always hold, the planted facts ("the ladder is six days late"), exceptions, failed requests, and controls that changed nothing.
3. After the round a model of another family reads the remarks and the pictures: what was confusing, what was missing, where somebody gave up. It quotes the move for each point.
4. The end is one short list, each fault once, with the command that plays it back. Each becomes a test with a fix, or is set aside with a reason.
5. The next round goes where this one did not: screens nobody opened, refusals nobody met.
