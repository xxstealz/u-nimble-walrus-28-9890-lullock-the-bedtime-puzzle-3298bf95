// breath.js — the closing breathing cue of Lullock. A slow halo grows as the
// player breathes in and shrinks as they breathe out, paced to slow breaths:
// four seconds in, six seconds out, three breaths, then a gentle good night.
// Nothing flashes, nothing counts down; the cue simply ends when it ends.

export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_COUNT = 3;

export function createBreath() {
  return {
    breath: 0, // which breath we are on (0-based)
    phase: 'in', // 'in' | 'out'
    t: 0, // seconds into the current phase
    done: false,
    phaseStarted: true,
  };
}

export function updateBreath(breath, dt) {
  if (breath.done) return 'done';
  breath.t += dt;
  const len = breath.phase === 'in' ? BREATH_IN : BREATH_OUT;
  if (breath.t >= len) {
    breath.t = 0;
    if (breath.phase === 'in') {
      breath.phase = 'out';
      breath.phaseStarted = true;
      return 'out';
    }
    breath.breath += 1;
    if (breath.breath >= BREATH_COUNT) {
      breath.done = true;
      return 'done';
    }
    breath.phase = 'in';
    breath.phaseStarted = true;
    return 'in';
  }
  return null;
}

// 0..1 size of the halo: grows while breathing in, shrinks while out.
export function breathSize(breath) {
  const len = breath.phase === 'in' ? BREATH_IN : BREATH_OUT;
  const p = Math.min(1, breath.t / len);
  // Ease in and out so the halo never jumps.
  const eased = p * p * (3 - 2 * p);
  return breath.phase === 'in' ? 0.35 + 0.65 * eased : 1 - 0.65 * eased;
}

export function drawBreath(ctx, breath, cx, cy, baseRadius) {
  const size = breathSize(breath);
  const r = baseRadius * size;
  // Halo.
  const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.35);
  halo.addColorStop(0, 'rgba(255, 233, 176, 0.28)');
  halo.addColorStop(1, 'rgba(255, 233, 176, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
  ctx.fill();
  // The breathing circle itself.
  ctx.strokeStyle = 'rgba(255, 238, 186, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  // The words, paced with the breath.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.95)';
  ctx.textAlign = 'center';
  ctx.font = '34px Georgia, serif';
  const word = breath.done ? '' : breath.phase === 'in' ? 'breathe in…' : 'breathe out…';
  ctx.fillText(word, cx, cy + 12);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 244, 214, 0.7)';
  const count = breath.done
    ? ''
    : `breath ${Math.min(breath.breath + 1, BREATH_COUNT)} of ${BREATH_COUNT}`;
  ctx.fillText(count, cx, cy + 44);
}

export function drawGoodNight(ctx, width, height) {
  ctx.fillStyle = 'rgba(255, 244, 214, 0.95)';
  ctx.textAlign = 'center';
  ctx.font = '44px Georgia, serif';
  ctx.fillText('good night', width / 2, height / 2 - 10);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
  ctx.fillText('the moon is home. sleep well.', width / 2, height / 2 + 28);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 244, 214, 0.55)';
  ctx.fillText('press R or click to play again', width / 2, height / 2 + 62);
}
