# Lullock — one slow puzzle to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/xxstealz/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/xxstealz/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a calm bedtime puzzle for desktop Chrome: one slow rotating puzzle
— a crescent moon you turn gently into its cradle — that gradually dims and
quiets as it goes, then ends on a short breathing cue. No score, no timer, no
fail state, no fast action: the whole point is a calm wind down for an adult
who plays to switch off.

## How a session goes

1. **Dusk.** The moon hangs low in a warm sky. Drag slowly (or use the
   arrow keys) to turn it toward its cradle.
2. **Dimming.** As the moon turns home, the sky deepens from dusk to twilight
   to night, stars arrive one by one, and the soft pad quiets.
3. **Settling.** The moon slips into its cradle with a soft chime.
4. **Breathing.** A halo grows and shrinks — breathe in for four seconds,
   breathe out for six — three slow breaths.
5. **Good night.** The moon is home. Sleep well.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html` in
desktop Chrome. Everything it loads is a file under `game/` — no network, no
build step, no install. Sound starts on your first click (browsers ask for a
gesture first); the sound button top-right mutes it.

## Files

- `game/puzzle.js` — the moon piece: turning, alignment, settling
- `game/dim.js` — the slow dimming sky, stars, night markers
- `game/audio.js` — the soft synthesised pad, fading with the night
- `game/breath.js` — the closing breathing cue and good night
- `game/main.js` — the loop and the session's state machine
- `main.ts` — hands the app in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`
