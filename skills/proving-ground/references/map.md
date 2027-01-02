# The map

Every place of a product and where each action leads, in one text that agents read before they design. It is generated from marks in the code, and a walk in the simulator proves them.

**Few places and many moments?** Write a table of moments instead: what each action means when. **Not worth it** before there is a world to walk in ([simulator.md](simulator.md)). The marks are cheap, the walker is not.

## The smallest form

**Mark each place and each way** in what ships. On a web page:

```html
<dialog data-place="trash" data-about="What was removed in the last 30 days, to be put back or deleted for good.">
<button data-leads="trash">
```

Elsewhere use what the views can carry and a program can read.

- What the code says already, as with `aria-controls`, needs no mark.
- Read names from headings and buttons, without numbers and sample content.
- Code that compares elements must not see the marks: in one application they cost the keyboard its focus.

**One command writes the text,** `docs/map.md`: a sorted line for each place, with what it is for and where it leads. Only whoever lands a batch makes it anew: written in branches, it conflicts in nearly every merge. The same command prints one part in detail.

**A wish** is what a person wants, with the presses it takes: `put back a removed picture: menu, trash, put back (3)`. The program counts them.

## Prove it

**The walk** starts from the worlds, and from the states of the [gallery](gallery.md) where there is one. It presses each way, looks whether the named place opened, then takes each wish. It reports

- a way that leads elsewhere, and what opened undeclared;
- a place it never met;
- a control without a name for a screen reader.

Two traps:

- It presses only declared ways, or it deletes things.
- It changes its world: take the shortest known path, and try failures again at the end.

**The page watches itself** in the browser checks that run anyway: the simulator reports what opens without a declared way.

The walk runs with the batch, which fails when the text in the repository is out of date.

**It grows into the longest check:** 171 seconds in one application. Split it by starting point, each part in a process and a world of its own. While you build, walk only the places you touch.

## Compare

One command compares the map of the commit you started from with yours: places and ways that came or went, wishes that take more presses. Leave out the names of buttons, which change with the content.

## What it does not tell

What a person looks for first, how full a screen is, what a thing remembers. So before a large design an agent that thinks walks the wishes too, and says where it hesitated.

## Without screens

Thought out, not tried:

| | A command line tool | A process |
|---|---|---|
| Place | a command | a state, with its owner |
| Way | the next command it prints | a handover |
| Walk | each in a scratch folder: the next command exists and works | one invented case, all the way |
| Wish, counted in | commands typed | handovers and waits |

## When it stands

Put this into `AGENTS.md` or `CLAUDE.md`:

> Before you design what people can do here or where they find it, read the map, `docs/map.md`. `<command>` makes it anew, `<command>` compares it with an earlier commit.
