# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lrsx163/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lrsx163/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirror Isles** — a spot-the-difference campaign across six twin islands. Every island
has a near-identical twin hiding 5–10 semantic differences: a lantern vanished, a boat
changed color, a cat moved, a snowman grew. Click either picture to ring a difference
on both with a green ✓ ring; chain finds to raise the streak multiplier — at a 3-streak
🔥 FEVER pays +150 and extra seconds per find. Every trick caught (👻 vanished, ✨ appeared,
🎨 recolored, 🧭 moved, 🔎 grew, 🌀 pattern-flipped) collects into the 📖 Diff Atlas tray,
and the level recap replays the full set. Spend hint pulses when stuck and open the zoom
lens for the sneaky ones. A wrong click costs 5 seconds and breaks the streak; finishing
with no mistakes and no hints earns the 🏅 PERFECT ISLAND +500 badge, 3 stars, and the
next island.

- 12 campaign levels over 6 hand-drawn procedural scenes (lantern harbor, garden
  market, cozy kitchen, night observatory, desert caravan, snowy village) with festoon
  bunting, clouds, sun/moon and textured ground — no external assets
- Streak multiplier + 🔥 FEVER chain bonus, 📖 Diff Atlas tray/recap, 🏅 perfect-island
  badge, time bonuses, limited hint pulse, zoom lens, star ratings
- ⚡ Blitz 90-second mode and a seeded 📅 Daily Twin (same seed = same puzzle)
- Mouse, touch and full keyboard play (arrow-key ring cursor, Enter to mark)
- WebAudio synth chimes, pause, campaign map with saved stars

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
