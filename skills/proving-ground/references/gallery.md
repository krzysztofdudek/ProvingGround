# The gallery

Every screen in every state, drawn in seconds by the views that ship. Shape a new look here. A throwaway drawing may serve a conversation, filled with the person's own numbers and longest names. Nothing is ever built from it.

**Not worth it** for a change of words: open the application.

## What a view must allow

1. It takes a state, draws it, and gives back what was pressed. It starts no engine and reads no file, network, clock or setting.
2. Size, light or dark, language and the hour are handed in.
3. Movement stands still on order.

In an old application give its views saved answers first: the real screen runs unchanged.

## Build it

**A small program of its own:** the views and the real core on its simulated outside. Leave out packaging, signing and what draws the whole application.

**One command** opens it, or writes a picture of each state, the whole page, into a folder outside the repository.

**A state is a name and the moves that lead to it,** in a world ([simulator.md](simulator.md)) or on the screen, such as opening a menu: `'nothing late': (world) => world.do({ bringBack: 'Ladder' })`.

What another process sends is drawn from its real answers too, outside the repository: invented ones can hide a contradiction. Without a simulator write the state as data.

**Which states:** each screen, window and menu with none, one, and as many things and as long names as the person really has; something chosen, something running, an error and a menu open. Name them so: `trash: many`. **The command fails** when a screen has no state, or no `many`, and no line says why. It reads the screens from the [map](map.md), or without one from the folder of the views. What floats is drawn at each edge too, and what strains in every size, light and dark.

**What a program asks of every state:**

- no text lies on text, is cut, or touches the edge of its pane;
- controls keep their padding and do not touch each other;
- a heading is nearer to what it names than to what stands before it;
- what scrolls shows that it does;
- focus and hover move nothing.

In a terminal: no line is wider than the window.

**One scale of distances,** a few named steps. A rule of the law refuses any other distance in a view.

| People see | The gallery is |
|---|---|
| a web page, also in a shell such as Electron | the views alone in the browser engine that people use; what the shell offers is a port |
| a native or phone application | the views alone on a pretended desktop or phone, on this computer where they run there |
| a terminal | the output as text in each width |

A catalogue such as Storybook becomes the gallery.

It lies in `sim/gallery/`, as in the example's law, or where your law has room for a tool.

## Change a look

1. **Change the real views on a branch.** What the core cannot do yet is a state written by hand, named `sketch …`. Moves replace it before the branch goes in. Show the owner the sketch before you build on, unless they gave you a free hand.
2. **Draw all states twice,** from the commit you started from and from yours, on one machine, and lay the pairs side by side. One commit drawn twice must agree with itself.
3. **Open every pair that differs.** One you did not mean to change is a fault.
4. **Somebody who did not build it judges:** every picture of a new gallery, later the pairs that differ. Give this, not your reasons:

   > Open each picture, a long one in pieces at full size. Name the picture and the place where something is off its axis, uneven, crowded or hard to read, or jumps between two moments. Read the words as a newcomer: where does one sentence contradict another? List the pictures you opened.

   After repairs somebody other than the builder opens the changed pictures.
5. **Whether it is beautiful the owner says,** in the open gallery.

What is found later becomes a state here or a test in memory. **Only the tests prove** that the application starts and is right after a failed answer or a move. What needs the real thing stands in [the simulator's list](simulator.md#what-it-cannot-show).

When the gallery stands, put this into `AGENTS.md` or `CLAUDE.md`:

> Before you change what people see, open the gallery: `<command>`. Shape it there with the real views, never build from a mock-up, and compare all states before and after.
