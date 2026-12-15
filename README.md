# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lrsx163/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lrsx163/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirror Isles** — a spot-the-difference campaign across **8 twin scenes, 16 levels
and 145 differences**. Every scene has a near-identical twin hiding 6–12 semantic
differences in **9 trick kinds**: a lantern vanished, a boat changed color, a cat
moved, a snowman grew, a pumpkin tilted, a turtle lost its shadow, a fish gained
zebra stripes. Click either picture to ring a difference on both with a green ✓
ring; chain finds to raise the streak multiplier — at a 3-streak 🔥 FEVER pays +150
and extra seconds per find, and every third link banks ⏱ +10s chain bonus. Every
trick caught (👻 vanished, ✨ appeared, 🎨 recolored, 🧭 moved, 🔎 grew, 🌀
pattern-flipped, 🔄 tilted, 🌑 no shadow, 🦓 striped) collects into the 📖 Diff
Atlas tray, and the level recap replays the full set. Spend hint pulses when stuck
and open the zoom lens for the sneaky ones. A wrong click costs 5 seconds and breaks
the streak; finishing with no mistakes and no hints earns the 🏅 PERFECT ISLAND +500
badge, 3 stars, and the next scene.

- 16 campaign levels over 8 hand-drawn procedural scenes (lantern harbor, garden
  market, cozy kitchen, night observatory, desert caravan, snowy village, coral
  reef, autumn fair) with festoon bunting, clouds, sun/moon and textured ground —
  no external assets
- 12 systems: streak multiplier, 🔥 FEVER chain, ⏱ chain time-bank, 📖 Diff Atlas
  tray + recap, 🏅 perfect-island badge, time bonuses, 💡 hint pulse, 🔍 zoom lens,
  ⭐ star ratings, 🗺 campaign map, ⚡ Blitz, 📅 Daily Twin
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
