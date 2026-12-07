# Warung Senja — Light the Lanterns, Brew the Coffee

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/woodpicker112/warung-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/woodpicker112/warung-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure for the make.fun bounty
"Make the best point and click game". It runs in a desktop browser from
static files, with no network request, played with keyboard and mouse.

You are a traveller arriving at a small coffee warung at dusk. Mbok Darmi,
the warung's owner, needs your help before night falls: light her three
lanterns and brew her special kopi tubruk. Find the matches, light the
lanterns one by one, take the sugar, brew the coffee — and serve it to her
while it is still hot. Mbok Darmi remembers everything you do: her words
change at every step, and a wrong move earns a gentle hint, never a scold.

## Play

- **Click** a glowing hotspot to use it — the cursor turns into a pointer
  and names what it will do
- **Matches** light the lanterns · **Sugar** sweetens the coffee ·
  **Pot** brews the kopi tubruk · **Mbok Darmi** talks, and takes the coffee
- **M** mute · **R** restart

Win when all three lanterns are lit and the coffee is served. The scene is
painted in code — dusk sky, the warung stall, flickering lanterns, drifting
fireflies — and every sound is synthesised with WebAudio: a match strike,
a lantern chime, a pour, and a little win jingle.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies. `main.ts` (Node 22) hands the game in: it
copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged scenes of the real game (`?shot=cover|brew|end`),
taken in a headless browser; see `shots.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ezxz8p86&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
