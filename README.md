# Proving Ground

A skill for coding agents. It sets up a project so that its tests never wait, and so that the same application code is tested, shown and explored in invented worlds.

## Why

I often tell an agent to make the tests five or ten times faster. It usually manages, because it cuts silly things. I keep meeting the same four:

- **Everything starts anew.** The tests of [Minions](https://github.com/krzysztofdudek/Minions) started a new program for each command. With the same code run inside the tests, 15 minutes became 9. In [Lawcheck](https://github.com/krzysztofdudek/Lawcheck), 219 tests of the whole program take 435 seconds. 182 tests of its parts take 15.
- **Work is done twice.** [Image Studio](https://github.com/krzysztofdudek/ImageStudio) made the same 13 test files about 45 times in one run.
- **The machine stands idle.** Minions split its tests between machines by file position. One machine worked 34 minutes and another 20.
- **The test sleeps.** One file in Image Studio paused 20 times for 0.3 seconds.

With this skill the agent builds the project so that these are hard to write, and a check stops the usual ones.

## What the agent sets up

- **An application that runs with nothing real behind it.** The disk, the network, the clock and other people's services sit behind ports. Each port has a real side and a simulated side, and one set of tests runs on both.
- **A law** for [Lawcheck](https://github.com/krzysztofdudek/Lawcheck). It stops a sleep in a test, a hidden clock, a port without its simulated side, and a simulator that would ship with the product. It knows the usual ways to write these, and it can be fooled.
- **A simulator with worlds.** A world has invented people, a history and a first day. The tests run in it with no delays. You click through the same world as a demo. Agents explore it as invented people and look for what breaks.
- **Planted faults.** The agent breaks the project on purpose, one fault at a time, and checks that something notices.

The skill also says where to stop. A small tool needs the seven rules for tests and little more. In a project that exists already the agent measures first, changes one area, and leaves alone what works.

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

- "Make these tests faster."
- "Hold this project against Proving Ground. What would you do first, and why?"
- "Set up a simulator for this project, so I can click through a demo."
- "Start this project so that we can test it in invented worlds."

## Limits

- The skill is new. The method comes from my own projects. I had five of them checked against the first version, and this one adds what it lacked for them. None of the five is rebuilt by it yet.
- The example is in TypeScript. In another language the agent has to rewrite the rules that read code.
- It is no library. Each project writes its own simulator.
- The part about exploring agents is a method in text. The example has no driver for them.

[MIT](LICENSE). Made by [Krzysztof Dudek](https://github.com/krzysztofdudek).
