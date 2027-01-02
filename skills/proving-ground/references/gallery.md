# The gallery

Every screen in every state, drawn in seconds by the views that ship. Shape a new look here, never in a mock-up, which is wrong after the first correction.

**Not worth it** for a change of words or a screen with few states: open the application.

## What a view must allow

1. It takes a state, draws it, and gives back what was pressed. It starts no engine and reads no file, network, clock or setting.
2. Size, light or dark, language and the hour are handed in.
3. Movement stands still on order: at its start, in the middle, at its end.

In an old application give its views saved answers first: the real screen runs unchanged. Free a view only where that fails, and only on the screen you change.

## Build it

**A small program of its own:** the views with their styles, letters and words, and the real core on its simulated outside. Leave out packaging, signing and what draws the whole application. If it takes minutes, find what it still drags in.

**One command** opens it, with a switch for each choice. With a folder outside the repository it writes there a picture of each state, the whole page and not only the window.

**A state is a name and the moves that lead to it,** in a world ([simulator.md](simulator.md)) or on the screen, such as opening a menu: `'nothing late': (world) => world.do({ bringBack: 'Ladder' })`.

`hold` shows what lies between two states, such as loading. When another process answers, save what it sends for each state. The batch asks again and compares all but ids, times and paths. A request that waits for news is answered at once. Draw its real answers too, and keep them out of the repository: invented ones can hide a contradiction. Without a simulator write the state as data.

**Which states:** empty, loading, one, full, refused, failed; the shortest and the longest words; everything open at once; what floats, in the middle and at each edge and corner. Those that strain are drawn in every size, light and dark.

| People see | The gallery is |
|---|---|
| a web page, also in a shell such as Electron | the views in a plain browser; what the shell offers is a port |
| a native or phone application | the views alone on a pretended desktop or phone, on this computer where they run there. One way to draw may lose system switches, another shadows: use both |
| a terminal | the output as text in each width |

A catalogue you have, such as Storybook, becomes the gallery. Bring none in.

It lies in `sim/gallery/`, as in the example's law, or where your law has room for a tool. Without room, a type lands first, alone.

## Change a look

1. **Change the real views on a branch.** What the core cannot do yet is a state written by hand, named `sketch …`. Moves replace it before the branch goes in. Show the owner the sketch before you build on, unless they gave you a free hand.
2. **Draw all states twice,** from the commit you started from and from yours, on one machine, and lay the pairs side by side. One commit drawn twice must first agree with itself.
3. **Open every pair that differs.** One you did not mean to change is a fault. When many differ on purpose, make that change on the old side too: then none may differ.
4. **Somebody who did not build it judges.** Give the pairs and this, not your reasons:

   > Open each picture, a long one in pieces at full size. Name the picture and the place where something is off its axis, unevenly spaced, hanging, cut, covered or hard to read, or jumps between two moments. Read the words as a newcomer: where does one sentence contradict another? List the pictures you opened.

   After repairs somebody other than the builder opens the changed pictures. Can you start nobody? Ask whoever gave you the work.
5. **Whether it is beautiful the owner says,** in the open gallery.

What is found later becomes a state here or a test in memory. **Only the tests prove** that the application starts, gets over a failed or cut answer and is right after a move. **The real device** is only for its keyboard, its own windows, touch, a second screen and the screen reader.

When the gallery stands, put this into `AGENTS.md` or `CLAUDE.md`:

> Before you change what people see, open the gallery: `<command>`. Shape it there with the real views, never in a mock-up, and compare all states before and after.
