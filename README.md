# Double Take! — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aoran5569-svg/makefun-spot-difference/rank.svg)

![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aoran5569-svg/makefun-spot-difference/reward.svg)

Entry for the make.fun bounty "Make the best spot the difference game"
(house template `best-game-01`, harness `program/v1`).

Two pictures, nearly twins. The right one hides a handful of changes — a
seagull that flew away, a crescent moon that filled in, a market cat who
wandered off, a planet that lost its ring. Click each difference, on either
picture, before the clock runs out.

## The four scenes

1. **Harbor Morning** — 5 differences, 2:30. A sleepy fishing town: lighthouse,
   sailboats, an ice-cream cart and one unreliable seagull.
2. **Forest Camp** — 6 differences, 2:30. Dusk, string lights, a tent, a fox,
   and an owl who may not stay for dinner.
3. **Night Market** — 7 differences, 2:45. Lanterns, steaming soup, fruit
   stalls and a cat who owns the fan stall.
4. **Starlight Observatory** — 7 differences, 3:00. The final hunt: a ringed
   planet, a rocket, a satellite and one extra star.

Every scene is painted from code on a canvas — no image files, no libraries,
no network requests. The two panels share one painter; the right panel is
drawn with the level's changes applied, so the pictures are identical except
for exactly the differences you are hunting.

## How it plays

- **Click a difference on either panel** — it is ringed with a check badge on
  both, with a confetti burst and a score popup. The HUD counts down how many
  remain, with a pip for each one.
- **Streaks:** finds within 8 seconds of each other chain for +20 bonus points
  each, and the find chime climbs in pitch with the streak.
- **Wrong clicks cost 5 seconds** and 25 points, with a red X and a shake.
  Clicking an already-found ring is free.
- **Hints:** 3 per scene. A hint pulses a shrinking ring on one unfound
  difference and costs 50 points.
- **Timer pressure:** the bar drains and turns red under 20 seconds; the last
  five seconds tick aloud. Run out of time and the answers are revealed as
  dashed rings so you can study them before retrying.
- **Stars:** clear a scene for 1–3 stars based on mistakes and hints used;
  stars persist between visits and show on the scene buttons.
- **Keyboard hunt:** arrow keys (or WASD) move a crosshair, `Tab` switches
  picture, `Enter` marks. `H` hint, `P` pause, `R` restart, `1`–`4` jump to a
  scene, `M` mute.
- **Sound** is a tiny WebAudio synth — find chimes, a sour wrong-note, hint
  shimmer, win fanfare. No audio files.

## Files

- `main.ts` — the hand-in (Node 22, standard library only). Copies `game/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `game/index.html` — page, HUD and styling.
- `game/src/main.js` — game state, input, HUD, overlays, render loop, and the
  `?shot=` poses used to photograph real game states for `screenshots/`.
- `game/src/levels.js` — the four scenes and every difference's position,
  click radius and label.
- `game/src/scene-painters.js` — the four hand-painted scenes; each takes the
  set of applied changes and draws exactly those differences.
- `game/src/draw-helpers.js` — shared canvas helpers (clouds, lanterns,
  bunting, seeded scatter so both panels decorate identically).
- `game/src/sound.js` — the WebAudio synth.
- `screenshots/` — four real renders of the game in Chrome, 1280×800: Harbor
  Morning mid-hunt (cover), Forest Camp with a hint pulsing on the owl, Night
  Market mid-hunt, and the Starlight Observatory cleared screen.
- `shots.json` — the screenshot poses, in order.

## Run it

Serve the folder with any static HTTP server and open the game:

```sh
python3 -m http.server 8080
# then open http://localhost:8080/game/
```

Hand it in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Prepared 2026-12-15 for batch approval.
