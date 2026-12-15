# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lrsx163/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lrsx163/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirror Isles** — a spot-the-difference campaign across six twin islands. Every island
has a near-identical twin hiding 5–10 semantic differences: a lantern vanished, a boat
changed color, a cat moved, a snowman grew. Click either picture to ring a difference
on both; chain finds to raise the streak multiplier, spend hint pulses when stuck, and
open the zoom lens for the sneaky ones. A wrong click costs 5 seconds and breaks the
streak; finishing fast and clean earns 3 stars and unlocks the next island.

- 12 campaign levels over 6 hand-drawn procedural scenes (lantern harbor, garden
  market, cozy kitchen, night observatory, desert caravan, snowy village), no assets
- Streak multiplier, time bonuses, limited hint pulse, zoom lens, star ratings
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
