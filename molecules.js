const TAU = Math.PI * 2;

// Luminous crimson-ember palette (8 tones for faster batching at 60-120 fps)
const CRIMSON = [
  '#5a1016', '#821720', '#ab1e27', '#d12931',
  '#eb4347', '#f77374', '#ffb2b0', '#fff0ef'
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

// 3D harmonic oscilloscope ribbon — represents signals, networks, and revived screens.
function signalTargets(width, height) {
  const surface = [];
  const shortSide = Math.min(width, height);
  const compact = width < 520;
  const cols = Math.round(compact ? clamp(width * 0.165, 52, 86) : clamp(width * 0.20, 62, 138));
  const rows = Math.round(compact ? clamp(shortSide * 0.058, 13, 18) : clamp(shortSide * 0.068, 15, 28));
  const pitch = 0.56;
  const yaw = -0.24;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (let i = 0; i < cols; i++) {
    const u = (i / (cols - 1)) * 2 - 1;
    const envelope = Math.cos(u * Math.PI * 0.46) ** 0.72;
    const waveA = Math.sin(u * Math.PI * 2.25) * 0.48 * envelope;
    const waveB = Math.cos(u * Math.PI * 1.5) * 0.28 * envelope;

    for (let j = 0; j < rows; j++) {
      const v = (j / (rows - 1)) * 2 - 1;
      const twist = u * 1.75;
      const band = v * 0.68 * (0.55 + 0.45 * envelope);
      const x0 = u * 1.92;
      const y0 = waveA + band * Math.cos(twist);
      const z0 = waveB + band * Math.sin(twist) + Math.sin(v * Math.PI) * 0.14;

      const rx = cy * x0 + sy * z0;
      const rz = -sy * x0 + cy * z0;
      const py = cp * y0 - sp * rz;
      const pz = sp * y0 + cp * rz;

      const crest = 1 - Math.abs(v) * 0.52;
      const tone = clamp(0.22 + 0.48 * crest + 0.34 * (pz + 0.7) / 1.4, 0.04, 1);
      surface.push({ x: rx, y: py, z: pz, tone });
      if (rx < minX) minX = rx;
      if (rx > maxX) maxX = rx;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }

  const scale = Math.min(width * 0.86 / (maxX - minX), height * 0.72 / (maxY - minY));
  const ox = (width - (maxX + minX) * scale) / 2;
  const oy = (height - (maxY + minY) * scale) / 2;
  const baseR = clamp(scale * (compact ? 0.0128 : 0.0115), compact ? 1.0 : 0.9, 1.65);

  return surface.map(p => ({
    x: ox + p.x * scale,
    y: oy + p.y * scale,
    z: p.z * scale,
    r: baseR * (0.72 + 0.48 * p.tone),
    ink: Math.round(p.tone * (CRIMSON.length - 1))
  }));
}

// Quiet full-width horizontal oscilloscope band between Proyectos and Sobre mí
function horizonTargets(width, height) {
  const dots = [];
  const stepX = clamp(width / 108, 7.5, 13.5);
  const rows = 5;
  const midY = height / 2;
  const spanY = Math.min(height * 0.3, 18);

  for (let x = stepX; x < width - stepX; x += stepX) {
    const t = x / width;
    const carrier = Math.sin(t * TAU * 2.4) * spanY * 0.55 + Math.sin(t * TAU * 5.2 + 0.6) * spanY * 0.22;
    for (let r = 0; r < rows; r++) {
      const f = (r / (rows - 1)) * 2 - 1;
      const y = midY + carrier * (1 - Math.abs(f) * 0.22) + f * spanY * 0.78;
      const centerGlow = 1 - Math.abs(f) * 0.7;
      const edgeFade = Math.sin(t * Math.PI) ** 0.45;
      const tone = clamp(0.16 + 0.78 * centerGlow * edgeFade, 0.05, 1);
      dots.push({
        x, y, z: f * 18,
        r: (0.9 + 0.65 * centerGlow) * (0.7 + 0.3 * edgeFade),
        ink: Math.round(tone * (CRIMSON.length - 1))
      });
    }
  }
  return dots;
}

// Distinctive Vigneau "V" with subtle curved basketball seam for the closing crest
function vmarkTargets(width, height) {
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const pen = mask.getContext('2d', { willReadFrequently: true });
  if (!pen) return [];

  const s = Math.min(width, height);
  const ox = (width - s) / 2;
  const oy = (height - s) / 2;
  const px = v => ox + (v / 64) * s;
  const py = v => oy + (v / 64) * s;

  // Subtle curved seam arc (encoded in blue channel so we can tone it distinctly)
  pen.strokeStyle = 'rgb(40, 40, 255)';
  pen.lineWidth = s * 0.048;
  pen.lineCap = 'round';
  pen.beginPath();
  pen.moveTo(px(47.5), py(7));
  pen.bezierCurveTo(px(36.5), py(19), px(35), py(38), px(44), py(56.5));
  pen.stroke();

  // Crisp left arm of V (warm white -> green=255)
  pen.fillStyle = 'rgb(255, 255, 255)';
  pen.beginPath();
  pen.moveTo(px(12.5), py(15));
  pen.lineTo(px(23.5), py(15));
  pen.lineTo(px(33.5), py(43.5));
  pen.lineTo(px(29.2), py(51.5));
  pen.lineTo(px(25.5), py(51.5));
  pen.closePath();
  pen.fill();

  // Curved crimson right arm of V (red=255, green=0)
  pen.fillStyle = 'rgb(255, 30, 30)';
  pen.beginPath();
  pen.moveTo(px(29.2), py(51.5));
  pen.lineTo(px(36.8), py(51.5));
  pen.bezierCurveTo(px(41), py(36.5), px(46), py(25.5), px(54), py(15));
  pen.lineTo(px(44.2), py(15));
  pen.bezierCurveTo(px(38.2), py(25), px(35), py(34), px(33.5), py(43.5));
  pen.closePath();
  pen.fill();

  const pixels = pen.getImageData(0, 0, width, height).data;
  const step = clamp(s / 36, 3.2, 5.0);
  const dots = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const idx = (Math.floor(y) * width + Math.floor(x)) * 4;
      if (pixels[idx + 3] < 105) continue;
      const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2];
      let tone, z;
      if (r > 200 && g > 200) {
        // Warm white left arm
        tone = clamp(0.84 + (1 - y / height) * 0.16, 0.82, 1);
        z = 12;
      } else if (r > 200) {
        // Vivid crimson curved right arm
        tone = clamp(0.45 + (1 - y / height) * 0.30, 0.42, 0.76);
        z = 4;
      } else {
        // Subtle seam arc
        tone = 0.20;
        z = -10;
      }
      dots.push({
        x, y, z,
        r: step * (b > 200 && r < 100 ? 0.30 : 0.37),
        ink: Math.round(tone * (CRIMSON.length - 1))
      });
    }
  }
  return dots;
}

function textTargets(text, width, height) {
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const pen = mask.getContext('2d', { willReadFrequently: true });
  if (!pen) return [];
  const words = text.trim().split(/\s+/);
  let lines = [words.join(' ')];
  pen.textAlign = 'center';
  pen.font = '700 100px "Space Grotesk", system-ui, sans-serif';

  if (lines[0].length > 11 && words.length > 1) {
    let best = Infinity;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const longest = Math.max(...pair.map(line => pen.measureText(line).width));
      if (longest < best) {
        lines = pair;
        best = longest;
      }
    }
  }

  const longest = Math.max(1, ...lines.map(line => pen.measureText(line).width));
  const size = Math.min(width * 0.82 * 100 / longest, height * 0.50 / lines.length);
  pen.font = `700 ${size}px "Space Grotesk", system-ui, sans-serif`;
  pen.fillStyle = '#fff';
  const lineHeight = size * 1.08;
  const top = (height - (lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => {
    const metrics = pen.measureText(line);
    const baseline = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
    pen.fillText(line, width / 2, top + i * lineHeight + baseline);
  });

  const pixels = pen.getImageData(0, 0, width, height).data;
  const step = clamp(Math.min(size * 0.058, width / 120), 2.3, 4.8);
  const dots = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 130) continue;
      const tone = clamp(0.46 + (0.55 - y / height) * 0.52 + Math.sin(x / width * 5) * 0.14, 0.16, 1);
      dots.push({ x, y, z: 0, r: step * 0.36, ink: Math.round(tone * (CRIMSON.length - 1)) });
    }
  }
  return dots;
}

// Draw small diagrams in a fixed coordinate space, then space their particles
// in screen pixels so the same outlines stay legible on phones and desktops.
function particlePlot(width, height, drawingWidth, drawingHeight) {
  const scale = Math.min(width * 0.84 / drawingWidth, height * 0.74 / drawingHeight);
  const left = (width - drawingWidth * scale) / 2;
  const top = (height - drawingHeight * scale) / 2;
  const spacing = clamp(width / 140, 3.1, 5.1) / scale;
  const radius = clamp(scale * 0.87, 0.9, 1.55);
  const dots = [];

  function dot(x, y, ink, mark = {}) {
    dots.push({ x: left + x * scale, y: top + y * scale, z: 0, r: radius, ink, baseInk: ink, ...mark });
  }

  function line(points, ink, mark) {
    let carry = 0;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const length = Math.hypot(x1 - x0, y1 - y0);
      if (!length) continue;
      for (; carry < length; carry += spacing) {
        const t = carry / length;
        dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ink, mark);
      }
      carry -= length;
    }
  }

  function ring(x, y, r, ink, mark) {
    const points = Array.from({ length: 25 }, (_, i) => {
      const angle = i / 24 * TAU;
      return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
    });
    line(points, ink, mark);
  }

  function box(x, y, w, h, r, ink, mark) {
    const points = [];
    const corners = [[x + w - r, y + r], [x + w - r, y + h - r], [x + r, y + h - r], [x + r, y + r]];
    for (let i = 0; i < corners.length; i++) {
      const [cx, cy] = corners[i];
      for (let j = 0; j <= 4; j++) {
        const angle = (i - 1 + j / 4) * Math.PI / 2;
        points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
      }
    }
    points.push(points[0]);
    line(points, ink, mark);
  }

  return { dots, dot, line, ring, box };
}

function keyboardTargets(width, height) {
  const { dots, box, dot, line } = particlePlot(width, height, 224, 102);
  box(2, 2, 220, 96, 12, 6);
  box(7, 7, 210, 87, 8, 2);
  line([[24, 102], [200, 102]], 3);
  const rows = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
  rows.forEach((row, i) => {
    const startX = (224 - (row.length * 19 - 4)) / 2;
    const y = 14 + i * 19;
    Array.from(row).forEach((key, j) => {
      const x = startX + j * 19;
      const accent = key === 'f' || key === 'j';
      box(x, y, 15, 14, 2, accent ? 5 : 3, { key });
      dot(x + 7.5, y + 7, accent ? 6 : 1, { key, keyCenter: true });
    });
  });
  box(66, 72, 92, 13, 3, 4, { key: ' ' });
  line([[102, 78.5], [122, 78.5]], 2, { key: ' ', keyCenter: true });
  return dots;
}

function routeTargets(width, height) {
  const { dots, line, ring, dot } = particlePlot(width, height, 232, 110);
  const start = 23, fork = 98, end = 197;
  line([[start, 55], [fork, 55]], 5, { trace: true });
  line([[fork, 55], [125, 24], [end, 24]], 5, { trace: true });
  line([[fork, 55], [125, 86], [end, 86]], 3, { trace: true });
  line([[40, 63], [90, 63], [119, 94], [181, 94]], 2);
  line([[109, 35], [122, 16], [181, 16]], 2);

  ring(14, 55, 12, 5);
  ring(14, 55, 6, 3);
  dot(14, 55, 7);
  ring(fork, 55, 5, 7);

  for (const [y, ink] of [[24, 6], [86, 4]]) {
    ring(211, y, 14, ink);
    ring(211, y, 8, Math.max(2, ink - 2));
    dot(211, y, 7);
    line([[229, y - 8], [229, y + 8]], ink);
  }
  const first = dots.find(p => p.trace).x;
  const last = dots.findLast(p => p.trace).x;
  for (const p of dots) {
    if (p.trace) p.travel = (p.x - first) / Math.max(1, last - first);
  }
  return dots;
}

function screenTargets(width, height) {
  const { dots, box, dot, line, ring } = particlePlot(width, height, 248, 106);
  [13, 45, 77].forEach((x, station) => {
    ring(x, 55, 6.5, 5, { station });
    dot(x, 55, 7, { station });
    const last = x + (station === 2 ? 28 : 25);
    line([[x + 8, 55], [last, 55]], 2, { station });
  });
  const television = { station: 3 };
  box(108, 5, 134, 79, 8, 6, television);
  box(114, 11, 122, 66, 5, 3, television);
  for (const y of [24, 35, 46, 57, 68]) {
    line([[122, y], [228, y]], 0, television);
  }
  line([[168, 30], [168, 57], [191, 43.5], [168, 30]], 7, television);
  line([[175, 84], [175, 97]], 5, television);
  line([[148, 101], [202, 101]], 5, television);
  dot(232, 81, 7, television);
  return dots;
}

export function createParticleField(canvas, initial = { shape: 'signal' }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setForm() {}, pulse() {}, destroy() {} };

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const inks = CRIMSON.map(() => []);
  let form = initial, width = 0, height = 0, dpr = 1;
  let particles = [], waves = [], pointer = null;
  let visible = false, disposed = false, frame = 0, previousTime = 0, phase = 0;
  let settled = true, touchStart = null, touchTimer = 0;
  let traceTime = null;

  function buildTargets() {
    if (form.text) return textTargets(form.text, width, height);
    if (form.shape === 'horizon') return horizonTargets(width, height);
    if (form.shape === 'vmark') return vmarkTargets(width, height);
    if (form.shape === 'keyboard') return keyboardTargets(width, height);
    if (form.shape === 'routes') return routeTargets(width, height);
    if (form.shape === 'screen') return screenTargets(width, height);
    return signalTargets(width, height);
  }

  function groupByInk() {
    for (const group of inks) group.length = 0;
    for (const p of particles) {
      if (p.key !== undefined) {
        p.ink = p.key === form.key ? (p.keyCenter ? 5 : 7) : p.baseInk;
      }
      if (p.station !== undefined) {
        p.ink = form.step == null || p.station <= form.step ? p.baseInk : Math.min(p.baseInk, 2);
      }
      inks[p.ink].push(p);
    }
  }

  function rebuild(animate) {
    if (!width || !height) return;
    const targets = buildTargets();
    const old = particles;
    particles = targets.map((target, i) => {
      const prior = animate && old.length ? old[Math.floor(i * old.length / targets.length)] : null;
      return { ...target, px: prior?.px ?? target.x, py: prior?.py ?? target.y, vx: 0, vy: 0 };
    });
    groupByInk();
    settled = !animate;
    draw(0, true);
    schedule();
  }

  function hasAmbientDrift() {
    return !form.text && !motion.matches && (form.shape === 'signal' || form.shape === 'horizon' || form.shape === 'vmark');
  }

  function stepPhysics(dt, ambient, reach, reachSq) {
    phase += dt * 0.018;
    const drift = ambient
      ? Math.sin(phase * (form.shape === 'vmark' ? 0.55 : 0.42)) * (form.shape === 'vmark' ? 0.045 : 0.075)
      : 0;
    const damping = Math.pow(0.80, dt);
    const springK = 0.064 * dt;
    const waveSpeed = dt * Math.max(6.5, Math.min(width, height) * 0.032);
    const isHorizon = form.shape === 'horizon';
    const hasPointer = Boolean(pointer);
    const ptrX = hasPointer ? pointer.x : 0;
    const ptrY = hasPointer ? pointer.y : 0;
    const waveCount = waves.length;
    let moving = false;

    for (let w = 0; w < waveCount; w++) {
      const wave = waves[w];
      wave.previous = wave.radius;
      wave.radius += waveSpeed;
      wave.prevSq = wave.previous * wave.previous;
      wave.radSq = wave.radius * wave.radius;
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const waveY = isHorizon && ambient ? Math.sin(phase * 0.9 + p.x * 0.018) * 2.2 : 0;
      const tx = p.x + drift * p.z;
      const ty = p.y + drift * p.z * 0.32 + waveY;

      if (settled || motion.matches) {
        p.px = tx;
        p.py = ty;
        continue;
      }

      p.vx += (tx - p.px) * springK;
      p.vy += (ty - p.py) * springK;

      if (hasPointer) {
        const dx = p.px - ptrX;
        const dy = p.py - ptrY;
        const distSq = dx * dx + dy * dy;
        if (distSq < reachSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const f = 1 - dist / reach;
          const push = (f * f * 7.6 * dt) / dist;
          p.vx += dx * push;
          p.vy += dy * push;
        }
      }

      for (let w = 0; w < waveCount; w++) {
        const wave = waves[w];
        const dx = p.px - wave.x;
        const dy = p.py - wave.y;
        const distSq = dx * dx + dy * dy;
        if (distSq >= wave.prevSq && distSq < wave.radSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const push = ((1 - dist / wave.limit) * 7.2) / dist;
          p.vx += dx * push;
          p.vy += dy * push;
        }
      }

      p.vx *= damping;
      p.vy *= damping;
      p.px += p.vx * dt;
      p.py += p.vy * dt;
      if (Math.abs(tx - p.px) + Math.abs(ty - p.py) > 0.42) moving = true;
    }

    return moving;
  }

  function draw(dt, force = false) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const ambient = hasAmbientDrift();
    const reach = clamp(Math.min(width, height) * 0.28, 36, 102);
    const reachSq = reach * reach;
    let moving = false;

    if (dt > 1.35 && !settled && !motion.matches) {
      // Sub-step only if a frame took unusually long, keeping springs mathematically stable
      const steps = dt > 2.2 ? 3 : 2;
      const sub = dt / steps;
      for (let s = 0; s < steps; s++) {
        moving = stepPhysics(sub, ambient, reach, reachSq) || moving;
      }
    } else {
      moving = stepPhysics(dt, ambient, reach, reachSq);
    }

    for (let ink = 0; ink < inks.length; ink++) {
      const group = inks[ink];
      if (!group.length) continue;
      ctx.fillStyle = CRIMSON[ink];
      ctx.beginPath();
      for (let i = 0; i < group.length; i++) {
        const p = group[i];
        ctx.moveTo(p.px + p.r, p.py);
        ctx.arc(p.px, p.py, p.r, 0, TAU);
      }
      ctx.fill();
    }

    if (traceTime !== null) {
      traceTime += dt;
      const progress = traceTime / 42;
      ctx.fillStyle = CRIMSON[7];
      ctx.beginPath();
      for (const p of particles) {
        if (!p.trace || Math.abs(p.travel - progress) > 0.075) continue;
        ctx.moveTo(p.px + p.r * 1.35, p.py);
        ctx.arc(p.px, p.py, p.r * 1.35, 0, TAU);
      }
      ctx.fill();
      if (progress > 1.075) traceTime = null;
    }

    for (let w = 0; w < waves.length; w++) {
      const wave = waves[w];
      const opacity = Math.max(0, 1 - wave.radius / wave.limit) * 0.30;
      ctx.strokeStyle = `rgba(235, 67, 71, ${opacity})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, TAU);
      ctx.stroke();
    }
    if (waves.length) waves = waves.filter(wave => wave.radius < wave.limit);
    if (!force) settled = !pointer && !waves.length && !moving;
    if (particles.length && !canvas.hasAttribute('data-ready')) canvas.dataset.ready = 'true';
  }

  // Pure requestAnimationFrame with no artificial 30 FPS cap:
  // sustains 60 FPS (and 90-120 FPS on high-refresh phones/displays) using elapsed time.
  function tick(time) {
    frame = 0;
    const elapsedMs = previousTime ? Math.min(50, Math.max(1, time - previousTime)) : 16.667;
    const dt = elapsedMs / 16.667;
    previousTime = time;
    draw(dt);
    schedule();
  }

  function schedule() {
    if (!frame && !disposed && visible && !document.hidden && !motion.matches
        && width && height && (hasAmbientDrift() || !settled || waves.length || traceTime !== null)) {
      frame = requestAnimationFrame(tick);
    }
  }

  function resume() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    schedule();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.round(rect.width), nextHeight = Math.round(rect.height);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!nextWidth || !nextHeight || (width === nextWidth && height === nextHeight && dpr === nextDpr)) return;
    const keepMorph = width > 0 && height > 0 && visible && !motion.matches && !settled;
    if (keepMorph) {
      const sx = nextWidth / width, sy = nextHeight / height;
      for (const p of particles) {
        p.px *= sx;
        p.py *= sy;
      }
    }
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    waves = [];
    rebuild(keepMorph);
  }

  function position(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function emitWave(point) {
    if (motion.matches || !width || !height) return;
    const limit = Math.hypot(width, height) * 0.85;
    waves = [...waves.slice(-2), { ...point, radius: 0, previous: 0, prevSq: 0, radSq: 0, limit }];
    settled = false;
    schedule();
  }

  canvas.addEventListener('pointermove', event => {
    if (motion.matches) return;
    visible = true;
    pointer = position(event);
    settled = false;
    if (event.pointerType === 'touch') {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => { pointer = null; }, 220);
    }
    schedule();
  }, options);

  canvas.addEventListener('pointerleave', () => { pointer = null; }, options);
  canvas.addEventListener('pointercancel', () => { pointer = null; touchStart = null; }, options);

  canvas.addEventListener('pointerdown', event => {
    if (motion.matches || !event.isPrimary) return;
    const pt = position(event);
    if (event.button === 0 || event.pointerType === 'touch') {
      visible = true;
      touchStart = pt;
      pointer = pt;
      settled = false;
      if (event.pointerType === 'touch') {
        clearTimeout(touchTimer);
        touchTimer = setTimeout(() => { pointer = null; }, 260);
      }
      schedule();
    }
  }, options);

  canvas.addEventListener('pointerup', event => {
    if (motion.matches || !event.isPrimary || !touchStart) return;
    const pt = position(event);
    const moved = Math.hypot(pt.x - touchStart.x, pt.y - touchStart.y);
    touchStart = null;
    if (event.pointerType === 'touch') pointer = null;
    if (moved > 18) return;
    visible = true;
    emitWave(pt);
  }, options);

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) pointer = null;
    resume();
  }, { rootMargin: '80px 0px' });
  viewport.observe(canvas);

  document.addEventListener('visibilitychange', resume, options);
  motion.addEventListener('change', () => {
    pointer = null;
    waves = [];
    traceTime = null;
    phase = 0;
    rebuild(false);
    resume();
  }, options);

  resize();
  document.fonts?.ready.then(() => {
    if (!disposed && form.text) rebuild(false);
  });

  return {
    setForm(next) {
      if (disposed) return;
      const sameShape = next.text === form.text && next.shape === form.shape;
      if (sameShape && next.key === form.key && next.step === form.step) return;
      form = next;
      if (sameShape) {
        groupByInk();
        if (width && height) draw(0, true);
        return;
      }
      traceTime = next.shape === 'routes' && !motion.matches ? 0 : null;
      rebuild(!motion.matches && visible);
    },
    pulse() {
      if (disposed || !width || !height || motion.matches) return;
      if (form.shape === 'routes') {
        traceTime = 0;
        schedule();
      } else {
        emitWave({ x: width / 2, y: height / 2 });
      }
    },
    destroy() {
      disposed = true;
      clearTimeout(touchTimer);
      events.abort();
      observer.disconnect();
      viewport.disconnect();
      cancelAnimationFrame(frame);
    }
  };
}
