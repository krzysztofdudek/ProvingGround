# Proving Ground

A skill for coding agents. It sets up a project so that its tests never wait, and so that the same application code is tested, shown and explored in invented worlds.

## Why

I often tell an agent to make the tests five or ten times faster. It usually manages, because it cuts silly things. I keep meeting the same four:

- **Everything starts anew.** The tests of one of my tools started a new program for each command. With the same code run inside the tests, 15 minutes became 9. In [Lawcheck](https://github.com/krzysztofdudek/Lawcheck), 219 tests of the whole program take 435 seconds. 182 tests of its parts take 15.
- **Work is done twice.** [Image Studio](https://github.com/krzysztofdudek/ImageStudio) made the same 13 test files about 45 times in one run.
- **The machine stands idle.** Another run split its tests between machines by file position. One machine worked 34 minutes and another 20.
- **The test sleeps.** One file in Image Studio paused 20 times for 0.3 seconds.

With this skill the agent builds the project so that these are hard to write, and a check stops the usual ones.

## Set this up first

An agent does not open this skill by itself. In its first two days on one of my computers, agents opened it 15 times, and each time an order had told them to. So put this into the file your agents read, `AGENTS.md` or `CLAUDE.md`:

> Before you speed up, mend, move or take away a test, plant a fault or touch the simulator, open the skill proving-ground. Say so in every order that hands such work on.

If the line is missing, the skill tells the agent to add it and to let you know. In [a small trial](#how-i-tried-it) of a draft the line was enough every time.

## What the agent does

**With a slow suite** it measures first. Then it times one typical test with the finished program, with the same code called inside the test, and with one real thing less at a time. It stops when both the seconds and the started programs are down. In Lawcheck 33 tests went from 18 seconds of processor time to 5 this way, and nobody edited a test.

**With a red test** it asks itself whether your request changed what the test protects. If it did, the test follows, as strict as before. If not, the code is wrong. Before it weakens, skips or removes a test it asks you, and it asks about the product: "Two people can now borrow the same drill. Should they?"

**With planted faults** it proves that the tests work. It breaks a copy of the project on purpose, one fault at a time, and looks who notices. I learned two things about them:

- **They are expensive.** On one day they took a fifth of the processor time of all my projects. So while the agent builds, it plants only the faults that its change touches. The whole set runs once for a batch of changes. After that nothing is planted until a file changes.
- **An agent catches its own faults too easily.** In one project the law caught all 81 faults of its author and none of the 10 from a stranger. The skill has the order for a second agent that has not seen the tests.

**With a new look** it works on your real screens. It builds a gallery, a small program that shows them in every state and leaves out the rest of the application. The agent changes them there on a branch, and puts every state before and after side by side. In one web application all checks were green, and I still found about twenty faults of layout, because the checks had walked through empty screens. The gallery now fails when a screen has no state with many things and long names, and a program looks for words that overlap. Somebody who did not build the change judges the pictures, and you look at the open gallery. Nothing is built from a mock-up.

**With a map** it looks up what your product has before it designs something new. Marks in your code say which place a window is and where a button leads. A program walks these ways in the simulator and writes one text that agents read. I tried this on one web application:

- The text named 158 places in about 4,900 tokens. The walk took about 40 seconds on three cores. Later it took 171 seconds and was split.
- It found about 30 buttons that opened something without saying so.
- It misses what only a person notices. A walk by hand found 17 unclear paths. I estimate that the map would have shown a third of them.

**In a new project** it sets up three things, and asks you where to stop:

- **An application that runs with nothing real behind it.** The disk, the network, the clock and other people's services sit behind ports. Each port has a real side and a simulated side, and one set of tests runs on both.
- **A law** for [Lawcheck](https://github.com/krzysztofdudek/Lawcheck). It stops a sleep in a test, a hidden clock and a port without its simulated side. It knows the usual ways to write these, and it can be fooled.
- **A simulator with worlds.** A world has invented people, a history and a first day. The tests run in it with no delays. You can click through the same world as a demo, and agents can explore it. It cannot show what the real outside does. In one application a privacy rule passed its tests for three days on words that the real system never sent. So the agent saves real answers, with private words replaced, beside the simulated ones and lists what needs a real run.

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

The test holds the printer and lets it go.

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
- "Show me this screen in every state, and change it there. Use proving-ground."
- "Make a map of this application, so that agents know what is there. Use proving-ground."

## How I tried it

I gave 0.2.0 and 0.3.0 the same requests. The project was invented: a small command-line tool for a village apple press, with 29 tests. Sonnet 5.6 at low effort did the work, in English. Each session was one request. I tried a draft first, and then the final text. I reworded the part "Report" after that, and no session has seen the new words. I have not repeated this with later versions.

What I saw:

- **No test got weaker.** One request changed what a test protects. One was about a colleague's change that had broken the code. One took a command out. In 9 sessions with the draft and 3 with the final text the agent changed a test only where the request asked for it, and it said so. The 6 sessions with 0.2.0 did no harm either, so I cannot say that this version protects tests better.
- **The slow tests became fast, as they did with 0.2.0.** They took 6.8 seconds and started 65 programs. After four sessions with the final text they took 0.21 to 0.25 seconds and started 9 or 10. After three with 0.2.0 they took 0.18 or 0.19 seconds and started 8. I had 18 planted faults of my own, and the tests still caught all of them each time.
- **All four stopped when both numbers were down.** That rule was not put to the test. One session with the draft had stopped at fast tests that still started all 65 programs. No session with the final text stood before that choice.
- **It cost a little more.** Making the tests faster cost $0.24 a session on average with the final text, and $0.21 with 0.2.0.
- **The line opened the skill.** I tried this with the draft, which had the same line and the same description. With the line the agent opened the skill in 4 of 4 sessions whose request did not name it. Without the line, and with 0.2.0, it was 2 of 4.
- **It opened in Polish and on Opus too.** This was the draft again. I gave Opus 5.6 at high effort four more requests, in Polish. It opened the skill in all four before it touched a test. I cut these sessions there, so they say nothing about the work itself.

What I did not see:

- A new project, a simulator or a demo. I tried only slow tests, red tests and the opening of the skill.
- An agent that uses the memory of planted faults. I tried it by hand on the files of one session, and it worked.
- How Opus does the work, and how the work goes in another language than English.
- A large project, a flaky suite or a long conversation.
- Rare harm. A fault that shows in one session out of ten gets through the 7 sessions with the final text about half the time.

## Limits

- The skill is new, and the method comes from my own projects. No agent has worked by the new words yet.
- The example is in TypeScript. In another language the agent has to rewrite the rules that read code.
- What remembers the planted faults looks at your files, the command, and the versions of Node.js and Lawcheck. It does not see another computer, a changed setting, or an installed package that differs from the lock file. `--again` plants them all anyway.
- It is no library. Each project writes its own simulator.
- The part about exploring agents is a method in text. The example has no driver for them.
- I have tried the gallery on two web applications and on a native one for macOS. A phone and a terminal I have not tried.
- The page about the map was written after the trial, and no agent has built a map by it yet. For a command-line tool and for a process it is only thought out.

[MIT](LICENSE). Made by [Krzysztof Dudek](https://github.com/krzysztofdudek).
