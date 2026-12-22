# Clickers

Clickers are agents that use the application as people do, each in a world of its own. They look for what nobody thought to write a test for. They pass and fail nothing, and they never run before a commit.

## What a clicker gets

- **A person** with a reason to come and a mood: "You are on a bus, one hand free. Lend the ladder to your neighbour, then find out what is late."
- **A device:** a phone under touch, a tablet, a computer.
- **A limit of moves,** counted by the driver.
- **One tool, the driver.** Each call makes one move and answers with the new screen. The clicker sees what a person would see on that screen and nothing else: no code, no journal, no planted facts, no address to open.
- **A place for remarks:** `note`, which costs no move, and `done` with one sentence on whether it got what it came for.

It gets no script. Do not tell it what you suspect.

The driver has few verbs: `look`, `tap <n>`, `type <n> <text>`, `send <file from the shelf>`, `back`, `scroll`, `note`, `done`. The screen comes as text, with the controls numbered by the names a screen reader would say. A control without a name is a finding.

## A round

1. Start with three to five clickers on a cheap, fast model. Each gets its own world: same description, different seed.
2. Make them differ in person, goal, device and patience. Put two of them into one world at the same time.
3. Before the first move check what each agent was given. Stop the round if it has any tool but the driver (a shell that can run nothing else will do), a key, or the rules of the person whose machine it runs on.
4. Keep for each one the journal, the moves, a picture after each move and the remarks.
5. Send the next round where the last one did not go: screens nobody opened, moves nobody made, refusals nobody met.

## The judges

**First a program,** after every move. It costs nothing and does not get tired:

- what must always hold: nothing lost, nothing from nowhere, the same number everywhere it is shown;
- the planted facts: the world knows the ladder is six days late, so a screen that says otherwise is wrong;
- an exception, an error in the console, a failed request;
- a control that changed nothing;
- text outside its box.

**Then a model of another family** than the clickers, because one family misses the same things. It reads the remarks and the pictures and answers what a program cannot: what was confusing, what was missing, where the person gave up. It quotes the move for each point.

What the world does on purpose, such as a printer that does not answer, is no finding. Neither is an input the simulated model was never taught; that goes on the simulator's list.

## The end of a round

- One short list, each fault once: who met it, in how many worlds, the first move, one picture.
- Each fault with the command that plays it back. Cut the journal down to the shortest one that still fails. That is the test.
- Each finding ends as a test with a fix, or set aside with a reason.
- When a round brings nothing new, change the people and the goals before you call the application good.

Clickers find what is broken and what is unclear. They cannot tell whether the product is what its owner wanted, and they never replace the owner's own click through the demo.
