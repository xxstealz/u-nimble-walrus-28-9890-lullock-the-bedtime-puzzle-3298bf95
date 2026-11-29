// dim.js — the slow dimming of Lullock's sky. The scene moves, in one smooth
// continuous gradient, from a warm dusk to a deep blue night. Nothing ever
// jumps: the light only ever fades a little at a time, and the stars arrive
// one by one as the dark deepens.

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

// Warm dusk -> deep night, as [top, middle, horizon] sky colours.
const DUSK = [[96, 74, 120], [214, 138, 96], [255, 196, 130]];
const NIGHT = [[10, 12, 34], [26, 30, 68], [52, 52, 96]];

export function createSky(width, height) {
  const stars = [];
  let seed = 20261129;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: rand() * width,
      y: rand() * height * 0.62,
      r: 0.6 + rand() * 1.5,
      // Each star has its own threshold: it only appears once the night is
      // dark enough for it, so they arrive gradually, never all at once.
      appearAt: 0.15 + rand() * 0.75,
      twinkle: rand() * Math.PI * 2,
    });
  }
  const motes = [];
  for (let i = 0; i < 26; i++) {
    motes.push({
      x: rand() * width,
      y: height * 0.55 + rand() * height * 0.4,
      r: 1 + rand() * 2,
      drift: 0.1 + rand() * 0.25,
      phase: rand() * Math.PI * 2,
    });
  }
  return { width, height, stars, motes, time: 0 };
}

export function drawSky(ctx, sky, dim, dt) {
  sky.time += dt;
  const top = mixColor(DUSK[0], NIGHT[0], dim);
  const mid = mixColor(DUSK[1], NIGHT[1], dim);
  const low = mixColor(DUSK[2], NIGHT[2], dim);
  const grad = ctx.createLinearGradient(0, 0, 0, sky.height);
  grad.addColorStop(0, `rgb(${top[0]},${top[1]},${top[2]})`);
  grad.addColorStop(0.55, `rgb(${mid[0]},${mid[1]},${mid[2]})`);
  grad.addColorStop(1, `rgb(${low[0]},${low[1]},${low[2]})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, sky.width, sky.height);

  // Stars, fading in one by one as the night deepens.
  for (const s of sky.stars) {
    const local = Math.max(0, Math.min(1, (dim - s.appearAt) / 0.25));
    if (local <= 0) continue;
    const tw = 0.75 + 0.25 * Math.sin(sky.time * 0.7 + s.twinkle);
    ctx.globalAlpha = local * tw;
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Slow drifting motes of light, like dust in lamplight.
  for (const m of sky.motes) {
    const y = m.y + Math.sin(sky.time * m.drift + m.phase) * 8;
    ctx.globalAlpha = 0.25 * (1 - dim * 0.6);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(m.x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Rolling hills at the bottom, darker as night falls.
  const hill = mixColor([58, 46, 66], [12, 14, 30], dim);
  ctx.fillStyle = `rgb(${hill[0]},${hill[1]},${hill[2]})`;
  ctx.beginPath();
  ctx.moveTo(0, sky.height);
  ctx.lineTo(0, sky.height * 0.86);
  ctx.quadraticCurveTo(sky.width * 0.3, sky.height * 0.78, sky.width * 0.55, sky.height * 0.86);
  ctx.quadraticCurveTo(sky.width * 0.8, sky.height * 0.93, sky.width, sky.height * 0.84);
  ctx.lineTo(sky.width, sky.height);
  ctx.closePath();
  ctx.fill();
}

// The three quiet markers of the night: dusk, twilight, night. They fill in
// softly as the dimming passes them — a progress of the evening, never a score.
export function drawNightMarkers(ctx, dim, cx, y) {
  const names = ['dusk', 'twilight', 'night'];
  const gap = 46;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13px Georgia, serif';
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * gap;
    const threshold = (i + 1) / 3;
    const filled = Math.max(0, Math.min(1, (dim - (threshold - 1 / 3)) / (1 / 3)));
    ctx.globalAlpha = 0.35 + 0.65 * filled;
    ctx.fillStyle = filled > 0.5 ? '#ffe9b0' : 'rgba(255, 233, 176, 0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
    ctx.fillText(names[i], x, y + 24);
  }
  ctx.restore();
}
