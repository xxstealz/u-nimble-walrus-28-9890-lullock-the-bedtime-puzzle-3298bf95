// main.js — Lullock's loop and state machine. The session flows, always
// slowly, through: title -> the slow turning of the moon -> the moon settling
// into its cradle -> the breathing cue -> good night. No score, no timer, no
// fail state: the only direction is toward sleep.

import { createSky, drawSky, drawNightMarkers } from './dim.js';
import {
  createPuzzle, turnPuzzleKey, puzzleBeginDrag, puzzleDrag, puzzleEndDrag,
  drawPuzzle, settlePuzzle,
} from './puzzle.js';
import { createAudio, startAudio, setAudioLevel, toggleMute, playSettleChime, playBreathTone } from './audio.js';
import { createBreath, updateBreath, drawBreath, drawGoodNight } from './breath.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const soundBtn = document.getElementById('sound');
const W = canvas.width;
const H = canvas.height;
const CX = W / 2;
const CY = H * 0.44;
const MOON_R = 110;

const sky = createSky(W, H);
const puzzle = createPuzzle();
const audio = createAudio();
const breath = createBreath();

// title | puzzle | settling | breathing | goodnight
let state = 'title';
let dim = 0; // 0 at dusk, 1 at deep night: follows the moon's alignment.
let settleTimer = 0;
let chimePlayed = false;
let lastBreathPhase = null;
let dragging = false;

const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // start | dim | night | breath | goodnight

function applyShot() {
  if (!shot) return;
  if (shot === 'start') { state = 'title'; dim = 0; }
  if (shot === 'dim') { state = 'puzzle'; puzzle.alignment = 0.55; puzzle.angle = -0.6; dim = 0.55; }
  if (shot === 'night') {
    state = 'settling'; puzzle.settled = true; puzzle.alignment = 1; dim = 1;
    settleTimer = 2;
  }
  if (shot === 'breath') {
    state = 'breathing'; puzzle.settled = true; puzzle.alignment = 1; dim = 1;
    breath.phase = 'in'; breath.t = 1.6;
  }
  if (shot === 'goodnight') { state = 'goodnight'; puzzle.settled = true; puzzle.alignment = 1; dim = 1; }
}

function resetSession() {
  const fresh = createPuzzle();
  puzzle.angle = fresh.angle;
  puzzle.target = fresh.target;
  puzzle.settled = false;
  puzzle.alignment = 0;
  puzzle.dragAngle = null;
  breath.breath = 0;
  breath.phase = 'in';
  breath.t = 0;
  breath.done = false;
  dim = 0;
  settleTimer = 0;
  chimePlayed = false;
  lastBreathPhase = null;
  state = 'title';
}

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = W / rect.width;
  const scaleY = H / rect.height;
  return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
}

function beginSession() {
  if (state !== 'title') return;
  state = 'puzzle';
  startAudio(audio);
}

canvas.addEventListener('pointerdown', (e) => {
  startAudio(audio);
  if (state === 'title') { beginSession(); return; }
  if (state === 'goodnight') { resetSession(); return; }
  if (state !== 'puzzle') return;
  const p = canvasPos(e);
  dragging = true;
  canvas.classList.add('dragging');
  canvas.setPointerCapture(e.pointerId);
  puzzleBeginDrag(puzzle, p.x, p.y, CX, CY);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || state !== 'puzzle') return;
  const p = canvasPos(e);
  puzzleDrag(puzzle, p.x, p.y, CX, CY, 1 / 60);
});

function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  canvas.classList.remove('dragging');
  puzzleEndDrag(puzzle);
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') { if (state === 'goodnight') resetSession(); return; }
  if (state === 'title' && (e.key === ' ' || e.key === 'Enter')) { beginSession(); return; }
  if (state !== 'puzzle') return;
  startAudio(audio);
  if (e.key === 'ArrowLeft') turnPuzzleKey(puzzle, -1, 1 / 60);
  if (e.key === 'ArrowRight') turnPuzzleKey(puzzle, 1, 1 / 60);
});

soundBtn.addEventListener('click', () => {
  startAudio(audio);
  const muted = toggleMute(audio);
  soundBtn.textContent = muted ? 'sound: off' : 'sound: on';
});

function update(dt) {
  // The night deepens exactly as far as the moon has turned: smooth, never
  // sudden, and it never goes backwards.
  const targetDim = state === 'title' ? 0 : puzzle.alignment;
  dim += (targetDim - dim) * Math.min(1, dt * 0.5);
  if (Math.abs(targetDim - dim) < 0.001) dim = targetDim;
  setAudioLevel(audio, dim);

  if (state === 'puzzle' && puzzle.settled) {
    state = 'settling';
    settleTimer = 0;
    if (!chimePlayed) { playSettleChime(audio); chimePlayed = true; }
  }
  if (state === 'settling') {
    settlePuzzle(puzzle, dt);
    settleTimer += dt;
    if (settleTimer > 2.2) { state = 'breathing'; lastBreathPhase = 'in'; }
  }
  if (state === 'breathing') {
    const change = updateBreath(breath, dt);
    if (change === 'in' || change === 'out') {
      lastBreathPhase = change;
      if (change === 'in') playBreathTone(audio, 4);
    }
    if (breath.done) state = 'goodnight';
  }
}

function draw() {
  drawSky(ctx, sky, dim, 1 / 60);
  // The moon always hangs in the sky; the cradle outline is drawn with it.
  drawPuzzle(ctx, puzzle, CX, CY, MOON_R, dim);

  if (state === 'title') {
    ctx.fillStyle = 'rgba(255, 244, 214, 0.95)';
    ctx.textAlign = 'center';
    ctx.font = '64px Georgia, serif';
    ctx.fillText('Lullock', CX, 150);
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = 'rgba(255, 244, 214, 0.8)';
    ctx.fillText('one slow puzzle to sleep', CX, 188);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = 'rgba(255, 244, 214, 0.65)';
    ctx.fillText('turn the moon home, and the night will dim around you', CX, H - 88);
    ctx.fillText('click or press space to begin', CX, H - 62);
    hintEl.style.display = 'none';
  } else if (state === 'puzzle' || state === 'settling') {
    drawNightMarkers(ctx, dim, CX, H - 66);
    ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
    ctx.textAlign = 'center';
    ctx.font = '16px Georgia, serif';
    const line = state === 'settling'
      ? 'the moon is home…'
      : 'slowly… turn the moon home';
    ctx.fillText(line, CX, H - 108);
    hintEl.style.display = '';
  } else if (state === 'breathing') {
    drawBreath(ctx, breath, CX, CY, 150);
    hintEl.style.display = 'none';
  } else if (state === 'goodnight') {
    drawGoodNight(ctx, W, H);
    hintEl.style.display = 'none';
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(loop);
}

applyShot();
// Small read-only handle for automated play-testing (state, dim, alignment).
window.__lullock = {
  get state() { return state; },
  get dim() { return dim; },
  get alignment() { return puzzle.alignment; },
  get settled() { return puzzle.settled; },
  get breath() { return { phase: breath.phase, count: breath.breath, done: breath.done }; },
};
if (shot) {
  // Frozen scenes for screenshots: draw once, no animation.
  drawSky(ctx, sky, dim, 0);
  draw();
} else {
  requestAnimationFrame(loop);
}
