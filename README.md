# Proving Ground

A skill for coding agents. It sets up a project so that its tests never wait, and so that the same application code is tested, shown and explored in invented worlds.

## Why

I often tell an agent to make the tests five or ten times faster. It usually manages, because it cuts silly things. I keep meeting the same four:

- **Everything starts anew.** The tests of [Minions](https://github.com/krzysztofdudek/Minions) started a new program for each command. With the same code run inside the tests, 15 minutes became 9. In [Lawcheck](https://github.com/krzysztofdudek/Lawcheck), 219 tests of the whole program take 435 seconds. 182 tests of its parts take 15.
- **Work is done twice.** [Image Studio](https://github.com/krzysztofdudek/ImageStudio) made the same 13 test files about 45 times in one run.
- **The machine stands idle.** Minions split its tests between machines by file position. One machine worked 34 minutes and another 20.
- **The test sleeps.** One file in Image Studio paused 20 times for 0.3 seconds.

With this skill the agent builds the project so that these are hard to write, and a check stops the usual ones.

## Set this up first

An agent does not open this skill by itself. In its first two days on one of my computers, agents opened it 15 times, and each time an order had told them to. So put this into the file your agents read, `AGENTS.md` or `CLAUDE.md`:

> Before you speed up, mend, move or take away a test, plant a fault or touch the simulator, open the skill proving-ground. Say so in every order that hands such work on.

If the line is missing, the skill tells the agent to add it and to let you know. I have not measured yet how often the line alone is enough.

## What the agent does

**With a slow suite** it measures first. Then it times one typical test with the finished program, with the same code called inside the test, and with one real thing less at a time. It stops when the seconds are gone. In Lawcheck 33 tests went from 18 seconds of processor time to 5 this way, and nobody edited a test.

**With a red test** it asks itself whether your request changed what the test protects. If it did, the test follows, as strict as before. If not, the code is wrong. Before it weakens, skips or removes a test it asks you, and it asks about the product: "Two people can now borrow the same drill. Should they?"

**With planted faults** it proves that the tests work. It breaks a copy of the project on purpose, one fault at a time, and looks who notices. I learned two things about them:

- **They are expensive.** On one day they took a fifth of the processor time of all my projects. So a fault that was caught is planted again only when something it rests on has changed.
- **An agent catches its own faults too easily.** In one project the law caught all 81 faults that its author had thought of, and none of the 10 from a stranger, who looked in other places. The skill has the order to give to a second agent that has not seen the tests.

**In a new project** it sets up three things, and asks you where to stop:

- **An application that runs with nothing real behind it.** The disk, the network, the clock and other people's services sit behind ports. Each port has a real side and a simulated side, and one set of tests runs on both.
- **A law** for [Lawcheck](https://github.com/krzysztofdudek/Lawcheck). It stops a sleep in a test, a hidden clock and a port without its simulated side. It knows the usual ways to write these, and it can be fooled.
- **A simulator with worlds.** A world has invented people, a history and a first day. The tests run in it with no delays. You can click through the same world as a demo, and agents can explore it and look for what breaks.

A small tool needs only the rules for its tests and a few planted faults.

## What a test looks like

The skill comes with a small application, a shed that lends tools to neighbours. Its label printer is slow. Here two people ask for the drill while the label is printing:

```ts
test('two people ask for one tool while its label is printing, and one gets it', async () => {
  const world = await openWorld({ description: quietStreet });
  await world.do({ hold: 'printer' });
  const iga = world.do({ as: 'Iga', lend: 'Drill', days: 3 });
  await world.pace.reached('printer');
  assert.equal(await world.do({ as: 'Olek', lend: 'Drill', days: 3 }), 'lent');
  await world.do({ release: 'printer' });
  assert.equal(await iga, 'tool-is-out');
});
```

The test holds the printer and lets it go. It never waits for it.

To see it work you need Node.js 24, git, and Lawcheck (`npm i -g lawcheck`):

```
git clone https://github.com/krzysztofdudek/ProvingGround
cd ProvingGround/skills/proving-ground/example
node test/run.mjs          # the tests
node test/planted.mjs      # plants fault after fault, and says who caught each one
node test/planted.mjs      # again: nothing has changed, so it plants none
node sim/main.ts demo      # the demo; it prints the address to open
```

## Install

**Claude Code**

```
claude plugin marketplace add krzysztofdudek/ProvingGround
claude plugin install proving-ground@proving-ground-marketplace
```

**GitHub Copilot CLI**

```
copilot plugin marketplace add krzysztofdudek/ProvingGround
copilot plugin install proving-ground@proving-ground-marketplace
```

**OpenAI Codex**

```
codex plugin marketplace add krzysztofdudek/ProvingGround
codex plugin add proving-ground@proving-ground-marketplace
```

**Cursor**

```
git clone https://github.com/krzysztofdudek/ProvingGround ~/.cursor/plugins/local/proving-ground
```

Then run **Developer: Reload Window**.

**Google Antigravity**

```
agy plugin install https://github.com/krzysztofdudek/ProvingGround
```

I installed it in Claude Code, Copilot and Codex, and a session in each one found the skill. Antigravity's own command validates and installs it, but I ran no session there. I have not run it in Cursor.

## Use

Ask your agent for what you want, for example:

- "Make these tests faster. Use proving-ground."
- "Plant faults in this project. What do its tests miss?"
- "Set up a simulator for this project, so I can click through a demo."
- "Start this project so that we can test it in invented worlds."

## Limits

- The skill is new, and the method comes from my own projects. I have not tried this version against the last one yet.
- The example is in TypeScript. In another language the agent has to rewrite the rules that read code.
- A caught fault is remembered only when one `node` command runs the tests and everything they start is Node.js. With Vitest, `npm test` or a browser the fault is planted every time.
- It is no library. Each project writes its own simulator.
- The part about exploring agents is a method in text. The example has no driver for them.

[MIT](LICENSE). Made by [Krzysztof Dudek](https://github.com/krzysztofdudek).
