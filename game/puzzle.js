// puzzle.js — the one slow piece of Lullock: a crescent moon the player turns
// gently into its cradle. No score, no timer, no fail state: the piece only
// ever drifts closer, and the night deepens as it does.

export const TWO_PI = Math.PI * 2;

// The cradle the moon belongs in, and the angle it starts from.
export const CRADLE_ANGLE = -Math.PI / 2; // moon pointing straight up
export const START_ANGLE = CRADLE_ANGLE + Math.PI * 0.82; // a long, slow turn away

function wrapAngle(a) {
  while (a > Math.PI) a -= TWO_PI;
  while (a < -Math.PI) a += TWO_PI;
  return a;
}

export function createPuzzle() {
  return {
    angle: START_ANGLE,
    target: CRADLE_ANGLE,
    settled: false,
    // 0 when far away, 1 when the moon sits in its cradle.
    alignment: 0,
    // How fast the piece is allowed to turn: deliberately slow, so nothing
    // in the session ever hurries.
    maxTurnPerSecond: 0.55,
    dragAngle: null,
  };
}

// Turn the piece by a raw delta (radians), clamped to the slow pace.
export function turnPuzzle(puzzle, delta, dt) {
  if (puzzle.settled) return;
  const cap = puzzle.maxTurnPerSecond * dt;
  const step = Math.max(-cap, Math.min(cap, delta));
  puzzle.angle = wrapAngle(puzzle.angle + step);
  updateAlignment(puzzle);
}

// Keyboard turning: -1 for left, +1 for right.
export function turnPuzzleKey(puzzle, dir, dt) {
  turnPuzzle(puzzle, dir * puzzle.maxTurnPerSecond * dt, dt);
}

// Dragging: the pointer angle around the moon's centre drives the piece.
export function puzzlePointerAngle(puzzle, px, py, cx, cy) {
  return Math.atan2(py - cy, px - cx);
}

export function puzzleBeginDrag(puzzle, px, py, cx, cy) {
  puzzle.dragAngle = puzzlePointerAngle(puzzle, px, py, cx, cy);
}

export function puzzleDrag(puzzle, px, py, cx, cy, dt) {
  if (puzzle.dragAngle === null) return;
  const now = puzzlePointerAngle(puzzle, px, py, cx, cy);
  let delta = wrapAngle(now - puzzle.dragAngle);
  puzzle.dragAngle = now;
  turnPuzzle(puzzle, delta, dt);
}

export function puzzleEndDrag(puzzle) {
  puzzle.dragAngle = null;
}

function updateAlignment(puzzle) {
  const away = Math.abs(wrapAngle(puzzle.angle - puzzle.target));
  const startAway = Math.abs(wrapAngle(START_ANGLE - CRADLE_ANGLE));
  const raw = 1 - away / startAway;
  puzzle.alignment = Math.max(0, Math.min(1, raw));
  if (away < 0.03) {
    puzzle.settled = true;
    puzzle.angle = puzzle.target;
    puzzle.alignment = 1;
  }
}

// Ease the piece the last little way into its cradle once it is close.
export function settlePuzzle(puzzle, dt) {
  if (!puzzle.settled) return false;
  const diff = wrapAngle(puzzle.target - puzzle.angle);
  puzzle.angle += diff * Math.min(1, dt * 3);
  if (Math.abs(diff) < 0.001) puzzle.angle = puzzle.target;
  return true;
}

// Draw the moon piece: a soft crescent with a warm glow, plus the faint
// cradle outline it belongs in. `dim` (0..1) darkens the piece as night falls.
export function drawPuzzle(ctx, puzzle, cx, cy, radius, dim) {
  const glow = 0.55 + 0.45 * (1 - dim);
  // Cradle: a whisper of where the moon belongs.
  ctx.save();
  ctx.globalAlpha = 0.16 + 0.1 * puzzle.alignment;
  ctx.strokeStyle = '#ffe9b0';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TWO_PI);
  ctx.stroke();
  ctx.restore();

  // Warm halo behind the piece.
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 1.7);
  halo.addColorStop(0, `rgba(255, 226, 150, ${0.30 * glow})`);
  halo.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.7, 0, TWO_PI);
  ctx.fill();

  // The crescent itself, rotated by the player's turning. It is painted on
  // a small offscreen canvas first, so the bite taken out of the disc shows
  // the sky behind it instead of a hole in the page.
  const off = document.createElement('canvas');
  const size = Math.ceil(radius * 3.6);
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  octx.translate(size / 2, size / 2);
  octx.rotate(puzzle.angle - CRADLE_ANGLE);
  const body = `rgba(255, 238, 186, ${0.95 - 0.25 * dim})`;
  const shade = `rgba(214, 178, 110, ${0.9 - 0.2 * dim})`;
  octx.fillStyle = body;
  octx.beginPath();
  octx.arc(0, 0, radius, 0, TWO_PI);
  octx.fill();
  // Craters, faint and soft, painted before the bite so none of them lands
  // in the empty part of the crescent.
  octx.fillStyle = shade;
  octx.globalAlpha = 0.5;
  octx.beginPath();
  octx.arc(-radius * 0.42, radius * 0.28, radius * 0.13, 0, TWO_PI);
  octx.arc(-radius * 0.18, -radius * 0.5, radius * 0.09, 0, TWO_PI);
  octx.arc(-radius * 0.58, -radius * 0.3, radius * 0.07, 0, TWO_PI);
  octx.fill();
  octx.globalAlpha = 1;
  // Bite taken out of the disc makes the crescent.
  octx.globalCompositeOperation = 'destination-out';
  octx.beginPath();
  octx.arc(radius * 0.42, -radius * 0.18, radius * 0.86, 0, TWO_PI);
  octx.fill();
  ctx.drawImage(off, cx - size / 2, cy - size / 2);
}
