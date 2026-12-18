// One canvas pixel grid for the sky, the letter fragments and the reveal.
const welcome = document.querySelector('.welcome');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0, Math.min(1, n));
const round = Math.round;

function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

// Sample the actual SVG on its 60 × 24 grid, including the two steps of shadow.
function monogram(random) {
  const stamp = surface(61, 26);
  const paths = [...welcome.querySelectorAll('path')].map(path => new Path2D(path.getAttribute('d')));
  for (const [dx, dy, color] of [[1, 2, '#421e42'], [0, 2, '#421e42'], [0, 1, '#b65465'], [0, 0, '#fff1d9']]) {
    stamp.setTransform(1, 0, 0, 1, dx, dy);
    stamp.fillStyle = color;
    stamp.fill(paths[0]);
    if (!dy) stamp.fillStyle = '#ff895e';
    stamp.fill(paths[1]);
  }
  const { data } = stamp.getImageData(0, 0, 61, 26);
  const pixels = [];
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const x = i / 4 % stamp.canvas.width, y = Math.floor(i / 4 / stamp.canvas.width);
    const distance = Math.hypot(x - 56, y - 20);
    pixels.push({
      x, y, face: data[i + 1] > 220, color: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
      start: 735 + 8 * distance + random() * 118,
      life: 330 + random() * 240,
      dx: 7 + random() * 49, dy: random() * 28 - 21,
      ember: ['#ff865c', '#ffba82', '#fee9c8', '#da697b', '#ffa979'][Math.floor(random() * 5)]
    });
  }
  return pixels;
}

function nightSky(w, h, random) {
  const sky = surface(w, h);
  const dusk = sky.createLinearGradient(0, 0, 0, h);
  for (const [stop, color] of [[0, '#0c0a20'], [.52, '#1e1435'], [.73, '#34204d'], [.84, '#8b405f'], [.91, '#ff9967']]) {
    dusk.addColorStop(stop, color);
  }
  sky.fillStyle = dusk;
  sky.fillRect(0, 0, w, h);

  // Stepped Andean ridges and a few lights in the valley below.
  for (const [level, color] of [[.84, '#4c2650'], [.885, '#2a1a40'], [.935, '#130f27']]) {
    let noise = 0;
    const phase = random() * 10;
    sky.fillStyle = color;
    for (let x = 0; x < w; x += 2) {
      noise = noise * .91 + random() * 3 - 1.5;
      const u = x / w;
      const ridge = .04 * Math.cos(u * 6.3) + .017 * Math.sin(17 * u + phase) + .008 * Math.cos(46 * u + phase);
      const y = 2 * round((h * (level - ridge) + noise) / 2);
      sky.fillRect(x, y, 2, h - y);
    }
  }
  for (let i = 0; i < w / 4; i++) {
    const x = round(random() * w);
    const y = round(h * (.947 + .041 * random() - .035 * Math.cos(6.3 * x / w)));
    sky.fillStyle = i % 6 ? '#9b4d68' : '#ffbb87';
    sky.fillRect(x, y, 1 + (i % 2), 1);
  }
  return sky.canvas;
}

function sparkle(ctx, x, y, radius) {
  if (!radius) return;
  const s = Math.ceil(radius / 9);
  ctx.fillStyle = '#fff5ce';
  ctx.fillRect(x - radius, y - s, radius * 2, s * 2);
  ctx.fillRect(x - s, y - radius, s * 2, radius * 2);
  ctx.fillRect(x - 2 * s, y - 2 * s, s * 4, s * 4);
}

function scene(ctx) {
  // Keep pixels aligned at all aspect ratios and bound the work on high-DPI phones.
  const { clientWidth: width, clientHeight: height } = welcome;
  const logo = Math.min(width * .63, height * .72, 456);
  const scale = Math.min(240 / logo, 1200 / Math.max(width, height));
  const w = ctx.canvas.width = round(width * scale);
  const h = ctx.canvas.height = round(height * scale);
  const unit = Math.max(1, round(logo * scale / 60));
  const left = round(w / 2) - 30 * unit, top = round(h * .45) - 13 * unit;
  const dotX = left + 56 * unit, dotY = top + 20 * unit;

  // Replaying or rotating the device keeps each fragment on its original path.
  let seed = 531;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pixels = monogram(random);
  const flare = ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, unit * 19);
  flare.addColorStop(0, '#ffd5a2');
  flare.addColorStop(.32, '#ff945572');
  flare.addColorStop(1, '#ff886000');
  const sky = nightSky(w, h, random);
  const stars = Array.from({ length: round(w * h / 2048) }, () => ({
    x: round(random() * w), y: round(random() * h * .78), phase: random() * 6.28
  })).filter(({ x, y }) => Math.abs(x - w / 2) > 33 * unit || Math.abs(y - h * .45) > 16 * unit);

  // The sky opens out from the coral dot in an irregular wave of square tiles.
  const tiles = [], edge = Math.max(6, round(Math.min(w, h) / 30));
  const reach = Math.hypot(dotX, Math.max(dotY, h - dotY));
  for (let y = 0; y < h; y += edge) {
    for (let x = 0; x < w; x += edge) {
      const r = Math.hypot(x - dotX, y - dotY) / reach;
      tiles.push({ x, y, start: 870 + r * 605 + random() * 110 });
    }
  }

  return function paint(ms) {
    ctx.drawImage(sky, 0, 0);
    stars.forEach(({ x, y, phase }, i) => {
      ctx.globalAlpha = .52 + .32 * Math.sin(phase + ms * .005);
      if (i % 16 === 0) sparkle(ctx, x, y, 3);
      else {
        ctx.fillStyle = i % 3 ? '#c8a7e9' : '#ffca9e';
        ctx.fillRect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
      }
    });
    ctx.globalAlpha = 1;
    if (ms > 870) {
      for (const { x, y, start } of tiles) {
        if (ms < start) continue;
        ctx.clearRect(x, y, edge, edge);
        const size = round(edge * (1 - clamp((ms - start) / 116)));
        if (!size) continue;
        const inset = Math.floor((edge - size) / 2);
        ctx.drawImage(sky, x + inset, y + inset, size, size, x + inset, y + inset, size, size);
      }
    }

    const shine = (ms - 95) / 9;
    for (const p of pixels) {
      const age = clamp((ms - p.start) / p.life);
      if (age === 1) continue;
      const x = left + p.x * unit, y = top + p.y * unit;
      if (!age) {
        const d = shine - (p.x + p.y * .42);
        ctx.fillStyle = p.face && d > 0 && d < 5 ? '#fffef4' : p.color;
        ctx.fillRect(x, y, unit, unit);
      } else {
        const size = Math.ceil(unit * (1 - age));
        ctx.fillStyle = age < .08 ? '#fff5c9' : p.ember;
        ctx.globalAlpha = Math.min(1, (1 - age) * 2);
        ctx.fillRect(x + round(unit * p.dx * age ** 1.35),
          y + round(unit * (p.dy * age - 20 * age * age)), size, size);
        ctx.globalAlpha = 1;
      }
    }

    // A shooting star catches the dot, lighting the first fragments.
    const flash = clamp(1 - Math.abs(ms - 686) / 183);
    if (flash) {
      ctx.fillStyle = flare;
      ctx.globalAlpha = flash * .78;
      ctx.fillRect(dotX - unit * 19, dotY - unit * 19, unit * 38, unit * 38);
      ctx.globalAlpha = 1;
    }
    if (ms > 80 && ms < 870) {
      const t = (ms - 80) / 570;
      for (let i = 26; i >= 0; i--) {
        const d = (1 - t) * (dotX + 10) + i * 3;
        if (d < 0) continue;
        ctx.globalAlpha = (1 - i / 27) ** 2;
        ctx.fillStyle = i < 7 ? '#fff7cd' : '#ff9264';
        ctx.fillRect(dotX - round(d), dotY - round(d * .48), 3, 2);
      }
      ctx.globalAlpha = 1;
      const d = Math.max(0, (1 - t) * (dotX + 10));
      sparkle(ctx, dotX - round(d), dotY - round(d * .48), round(unit * (1.6 * clamp(6 - t * 5) + 6 * flash ** 2)));
    }
  };
}

let frame, paint;
function closeIntro() {
  if (!root.classList.contains('entering')) return;
  window.removeEventListener('wheel', closeIntro);
  window.removeEventListener('touchmove', closeIntro);
  cancelAnimationFrame(frame);
  root.classList.remove('entering');
  welcome.classList.remove('playing');
  welcome.querySelector('canvas')?.remove();
  paint = null;
}

function play() {
  if (reduced.matches || document.hidden) return closeIntro();
  root.classList.add('entering');
  window.addEventListener('wheel', closeIntro, { passive: true });
  window.addEventListener('touchmove', closeIntro, { passive: true });
  // Use the CSS clock so slow module loads never prolong the intro.
  const clock = welcome.getAnimations?.()[0];
  // WebKit can run modules before applying the last pending stylesheet.
  if (!clock && welcome.getAnimations && document.readyState !== 'complete') {
    frame = requestAnimationFrame(play);
    return;
  }
  if (!clock || clock.playState === 'finished') return closeIntro();
  const fadeAt = clock.effect.getTiming().delay;
  const ctx = surface(1, 1);
  if (!ctx || clock.currentTime > 1100) return;
  paint = scene(ctx);
  welcome.append(ctx.canvas);
  welcome.classList.add('playing');
  function drawIntro() {
    const ms = clock.currentTime ?? 0;
    if (ms >= fadeAt) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }
    paint(ms);
    frame = requestAnimationFrame(drawIntro);
  }
  drawIntro();
}

welcome.addEventListener('animationend', closeIntro);
welcome.addEventListener('animationcancel', closeIntro);
welcome.addEventListener('click', closeIntro);
window.addEventListener('keydown', event => {
  if (!root.classList.contains('entering')) return;
  if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
  if (['Escape', 'Tab', 'Enter', ' '].includes(event.key)) closeIntro();
});
window.addEventListener('resize', () => {
  const canvas = welcome.querySelector('canvas');
  if (canvas) paint = scene(canvas.getContext('2d'));
});
window.addEventListener('hashchange', closeIntro);
document.addEventListener('visibilitychange', () => { if (document.hidden) closeIntro(); });
reduced.addEventListener('change', closeIntro);
document.getElementById('replay').addEventListener('click', () => {
  if (root.classList.contains('paused')) document.getElementById('pause').click();
  window.scrollTo({top: 0, behavior: 'instant'});
  play();
});
if (root.classList.contains('entering')) play();
