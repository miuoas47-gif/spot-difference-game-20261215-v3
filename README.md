# spot-difference-game-20261215-v3

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/miuoas47-gif/spot-difference-game-20261215-v3/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/miuoas47-gif/spot-difference-game-20261215-v3/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Double Take — The Lantern Keeper's album of almost-identical evenings.** An original spot-the-difference game with six hand-painted canvas scenes (Dawn Harbor, Night Market, Clockwork Garden, Snowy Cabin, Desert Observatory, Underwater Library), 5 → 8 differences each. Every scene is painted in code — no images, no libraries, no network — and the twin panel can only disagree at the marked spots, so every difference is fair.

## How to play

- Click or tap either picture where the twins disagree. A correct find rings both panels with a numbered marker and names what changed in the "Found so far" log; the big counter always shows how many differences remain.
- Beat the lantern clock (time bar + countdown; the last 10 seconds tick). Fast finds build a combo multiplier up to ×2.5.
- Three hearts per scene: a wrong click costs 5 seconds and a heart.
- Three hints per scene circle the neighbourhood of a remaining difference for −150 points.
- Hover a panel for a 2.3× magnifier lens (hold Shift to pin it). Keyboard: arrows move the reticle, Enter marks, Tab switches panel, H hint, P pause, R restart, 1–6 jump to a scene.
- Finish a scene for 1–3 stars (saved between visits); finish all six for the Keeper's trophy and a final grade. Synthesized WebAudio chimes rise with your combo — mute any time.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

Hand-in (what the grader runs, Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`, deterministically.

## Layout

- `game/index.html` — page structure and HUD
- `game/styles.css` — lantern-lit album styling
- `game/scenes.js` — the six painted scenes and their differences
- `game/audio.js` — synthesized sound effects
- `game/game.js` — timer, scoring, combos, hints, magnifier, keyboard, overlays
- `main.ts` — hand-in program; `serve.ts` — local static server
- `screenshots/` — four real renders of the game (cover first)

---

<sub>Entered on [make.fun](https://make.fun/?ref=6gvkzysc&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
