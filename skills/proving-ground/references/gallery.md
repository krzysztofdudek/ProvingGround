# The gallery

Every screen in every state, drawn in seconds by the views that ship. Shape a new look here, never in a mock-up: that is a second copy, wrong after the first correction.

**Not worth it** for a change of words, or for a screen or two with few states: look at those in the running application.

## What a view must allow

1. It takes a state, draws it, and gives back what was pressed. It starts no engine and reads no file, network, clock or setting.
2. Size, light or dark, language and the hour are handed in.
3. Movement stands still on order: at its start, in the middle, at its end.

In an old application first answer the calls of its views from saved answers: the real screen then runs unchanged. Free a view only where that fails, and only the screen you change.

## Build it

**A small program of its own,** `sim/gallery/`: the views with their styles, letters and words, and the core on its simulated outside. No engine, packaging or signing. If it takes minutes, find what it still drags in.

**One command** opens it, with a switch for each choice. With a folder it writes a picture of each state there, outside the repository. The picture holds the whole page, also what lies below the edge of the window.

**A state is a name and the moves that lead to it,** in a world ([simulator.md](simulator.md)) and on the screen itself, such as opening a menu, so the application can really reach it:

```ts
export const STATES: Record<string, (world: World) => Promise<unknown>> = {
  'ladder late': async () => {},
  'nothing late': (world) => world.do({ bringBack: 'Ladder' }),
};
```

`hold` shows what lies between two states, such as loading. When the core runs in another process, save what it sends for each state; the batch asks it again and compares, without what differs in every run: ids, times, paths. A request that waits for news is answered at once. Without a simulator write the state as data.

**Which states:** empty, loading, one, full, refused, failed; the shortest and the longest words; everything open at once; what floats, in the middle and at each edge and corner. Those that strain are drawn in every size, light and dark.

| People see | The gallery is |
|---|---|
| a web page, also in a shell such as Electron | the views in a plain browser; what the shell offers is a port |
| a native or phone application | the views alone on a pretended desktop or phone, on this computer where they run there |
| a terminal | the output as text in each width |

A catalogue that stands already, such as Storybook, becomes the gallery. Bring none in for this.

The example's law has the type `gallery`; another law gets it first, alone. The example itself, with one small screen, needs no gallery.

## Change a look

1. **Change the real views on a branch.** What the core cannot do yet is a state written by hand, named `sketch …`. Moves replace it before the branch goes in. Show the owner the sketch before you build on.
2. **Draw all states twice,** from the commit you started from and from yours, on one machine. Lay each pair side by side, those that differ first. One commit drawn twice must first agree with itself.
3. **Open every pair that differs.** One you did not mean to change is a fault.
4. **Somebody who did not build it judges,** a fresh agent or a person. Give the pairs and this, not your reasons:

   > Open each picture. Name the picture and the place where something is off its axis, unevenly spaced, hanging, cut, covered or hard to read, or jumps between two moments. Be as strict as with a wrong number. List the pictures you opened.

   If you can start nobody, ask whoever gave you the work.
5. **Whether it is beautiful the owner says,** in the open gallery.

What is found later comes back as a state here, or as a test in memory. **The gallery does not prove** that the application starts, gets over a failed or cut answer, or is right again after a move: that is for the tests. **The real device** is only for its keyboard, its own windows, touch, a second screen and the screen reader.

When the gallery stands, put this into `AGENTS.md` or `CLAUDE.md`:

> Before you change what people see, open the gallery: `<command>`. Shape it there with the real views, never in a mock-up, and compare all states before and after.
