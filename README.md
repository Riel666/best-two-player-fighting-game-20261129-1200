# best-two-player-fighting-game-20261129-1200

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Riel666/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Riel666/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Ember Clash — a two-player fighting game. Kestrel, the Crimson Swift,
faces Boulder, the Stone Wall, in a dusk arena: health bars, a 60-second
round timer, jabs, kicks and specials with different reach and recovery,
blocking, hit-stop, sparks, and a round that ends with a winner — first
to two rounds takes the match.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or run the entry program, which copies `game/` and `screenshots/` and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## What it is

- **Two fighters, one screen**: Kestrel (fast, 100 HP, Ember Bolt
  projectile) vs Boulder (slow, 120 HP, Quake Slam ground wave). Distinct
  silhouettes, colours and move sets — a match-up you can learn.
- **Moves with ranges**: jab is fast and short, kick reaches far but
  recovers slowly, the special is heavy with a 2.6 s cooldown. Block
  (hold) stops almost all damage; jump clears the ground wave.
- **Feel**: hits freeze the action for a beat (hit-stop), knock the loser
  back, throw sparks and shake the screen on heavy hits; synthesized
  WebAudio thuds, clinks and the KO boom — no audio files.
- **Complete**: title screen with mouse buttons, two-player local or vs
  CPU, 60-second rounds, best of three, K.O. / time-up round ends, winner
  screen and rematch.

## Controls

P1: A/D move · W jump · S block · F jab · G kick · H special. P2: ←/→
move · ↑ jump · ↓ block · , jab · . kick · / special. Mouse clicks the
menu buttons. P pauses · R rematches · M mutes.

## Verification

`node main.ts` with `MAKEFUN_OUTPUT_DIR` set copies `game/` and `screenshots/` and writes `dossier.json` (555,995 bytes), byte-identical across two runs. Screenshots are real renders of the game in headless Chromium at 1280x800: `1-cover.png` (81,224 bytes), `2-clash.png` (84,150 bytes), `3-ko.png` (86,851 bytes), `4-title.png` (127,714 bytes) — each under the 256 KiB cap.

Headless play-test with the real rules: the game loads with no console errors and no network requests (only the game's own files from localhost). Node smoke tests of the pure logic (movement, jump, jab/kick/special hit and damage, block chip, projectile, round end by KO and by timeout, match win at 2 rounds) all pass (13 checks). A live browser play-test clicked TWO PLAYERS, fought with real keys for both fighters (health fell), then forced two KOs: round 1 ended with KESTREL winning, round 2 ended the match 2–0.

## License

MIT — see LICENSE.
