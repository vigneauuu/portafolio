const TAU = Math.PI * 2;
const COPPER = [
  '#784022', '#954824', '#af5125', '#c25d2a', '#d46a31', '#e47838',
  '#ed8744', '#f39854', '#f8a663', '#fbb575', '#ffc58b', '#ffd5a7'
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

// A trefoil centerline with a circular cross-section. Sample its surface like
// engraved lines around a tube, then remove the dots behind its crossings.
function knotTargets(width, height) {
  const surface = [];
  const shortSide = Math.min(width, height);
  const rings = Math.round(clamp(shortSide * 0.54, 125, 290));
  const sides = Math.round(clamp(shortSide * 0.105, 28, 56));
  const pitch = 0.64;
  const tilt = -0.52;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (let i = 0; i < rings; i++) {
    const t = TAU * i / rings;
    const c = Math.cos(2 * t), s = Math.sin(2 * t);
    const lobe = Math.cos(3 * t), lift = Math.sin(3 * t);
    const radius = 1.26 + 0.70 * lobe;
    const cx = radius * c, cy = radius * s, cz = 0.91 * lift;
    const dx = -2.1 * lift * c - 2 * radius * s;
    const dy = -2.1 * lift * s + 2 * radius * c;
    const dz = 2.73 * lobe;
    const length = Math.hypot(dx, dy, dz);
    const planar = Math.hypot(dx, dy);
    const ax = -dy / planar, ay = dx / planar;
    const bx = -dz * ay / length, by = dz * ax / length, bz = planar / length;

    for (let j = 0; j < sides; j++) {
      const a = TAU * j / sides;
      const u = Math.cos(a), v = Math.sin(a);
      const nx = ax * u + bx * v, ny = ay * u + by * v, nz = bz * v;
      const normalY = cp * ny - sp * nz;
      const normalZ = sp * ny + cp * nz;
      if (normalZ < -0.03) continue;
      const x = cx + nx * 0.38, y = cy + ny * 0.38, z = cz + nz * 0.38;
      const projectedY = cp * y - sp * z;
      const px = ct * x - st * projectedY;
      const py = st * x + ct * projectedY;
      const depth = sp * y + cp * z;
      const light = -0.28 * nx - 0.50 * normalY + 0.70 * normalZ;
      const tone = clamp(0.32 + 0.65 * light + 0.14 * depth, 0.02, 1);
      surface.push({ x: px, y: py, z: depth, tone });
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
  }

  const scale = Math.min(width * 0.85 / (maxX - minX), height * 0.80 / (maxY - minY));
  const ox = (width - (maxX + minX) * scale) / 2;
  const oy = (height - (maxY + minY) * scale) / 2;
  const cell = Math.max(3, scale * 0.062);
  const columns = Math.ceil(width / cell) + 1;
  const depthMap = new Float32Array(columns * (Math.ceil(height / cell) + 1)).fill(-Infinity);
  for (const p of surface) {
    p.x = ox + p.x * scale;
    p.y = oy + p.y * scale;
    p.cell = Math.floor(p.y / cell) * columns + Math.floor(p.x / cell);
    depthMap[p.cell] = Math.max(depthMap[p.cell], p.z);
  }

  const dots = [];
  for (const p of surface) {
    if (p.z < depthMap[p.cell] - 0.20) continue;
    dots.push({
      x: p.x, y: p.y, z: p.z * scale,
      r: clamp(scale * 0.0155, 0.78, 1.55) * (0.68 + 0.42 * p.tone),
      ink: Math.round(p.tone * (COPPER.length - 1))
    });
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
  pen.font = '800 100px system-ui, sans-serif';

  if (lines[0].length > 12 && words.length > 1) {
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
  const size = Math.min(width * 0.85 * 100 / longest, height * 0.52 / lines.length);
  pen.font = `800 ${size}px system-ui, sans-serif`;
  pen.fillStyle = '#fff';
  const lineHeight = size * 1.07;
  const top = (height - (lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => {
    const metrics = pen.measureText(line);
    const baseline = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
    pen.fillText(line, width / 2, top + i * lineHeight + baseline);
  });

  const pixels = pen.getImageData(0, 0, width, height).data;
  const step = clamp(Math.min(size * 0.056, width / 137), 1.5, 5);
  const dots = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 130) continue;
      const tone = clamp(0.63 + (0.5 - y / height) * 0.6 + Math.sin(x / width * 6) * 0.13, 0, 1);
      dots.push({ x, y, z: 0, r: step * 0.37, ink: Math.round(tone * (COPPER.length - 1)) });
    }
  }
  return dots;
}

export function createParticleField(canvas, initial = { shape: 'knot' }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setForm() {}, destroy() {} };

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const inks = COPPER.map(() => []);
  let form = initial, width = 0, height = 0, dpr = 1;
  let particles = [], waves = [], pointer = null;
  let visible = false, disposed = false, frame = 0, previousTime = 0, phase = 0;
  let settled = true, touchStart = null;

  function rebuild(animate) {
    if (!width || !height) return;
    const targets = form.text ? textTargets(form.text, width, height) : knotTargets(width, height);
    const old = particles;
    particles = targets.map((target, i) => {
      const prior = animate && old.length ? old[Math.floor(i * old.length / targets.length)] : null;
      return { ...target, px: prior?.px ?? target.x, py: prior?.py ?? target.y, vx: 0, vy: 0 };
    });
    for (const group of inks) group.length = 0;
    for (const p of particles) inks[p.ink].push(p);
    settled = !animate;
    draw(0, true);
    schedule();
  }

  function draw(dt, force = false) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    phase += dt * 0.017;
    const drift = form.text || motion.matches ? 0 : Math.sin(phase * 0.29) * 0.087;
    const reach = clamp(Math.min(width, height) * 0.24, 32, 96);
    const damping = Math.pow(0.79, dt);
    let moving = false;
    for (const wave of waves) {
      wave.previous = wave.radius;
      wave.radius += dt * Math.max(6, Math.min(width, height) * 0.028);
    }

    for (let ink = 0; ink < inks.length; ink++) {
      ctx.fillStyle = COPPER[ink];
      ctx.beginPath();
      for (const p of inks[ink]) {
        const tx = p.x + drift * p.z, ty = p.y + drift * p.z * 0.38;
        if (settled || motion.matches) {
          p.px = tx;
          p.py = ty;
        } else {
          p.vx += (tx - p.px) * 0.059 * dt;
          p.vy += (ty - p.py) * 0.059 * dt;
          if (pointer) {
            const dx = p.px - pointer.x, dy = p.py - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < reach && distance > 0.1) {
              const push = (1 - distance / reach) ** 2 * 7 * dt / distance;
              p.vx += dx * push;
              p.vy += dy * push;
            }
          }
          for (const wave of waves) {
            const dx = p.px - wave.x, dy = p.py - wave.y;
            const distance = Math.hypot(dx, dy);
            if (distance >= wave.previous && distance < wave.radius && distance > 0.1) {
              const push = (1 - distance / wave.limit) * 7 / distance;
              p.vx += dx * push;
              p.vy += dy * push;
            }
          }
          p.vx *= damping;
          p.vy *= damping;
          p.px += p.vx * dt;
          p.py += p.vy * dt;
          if (Math.abs(tx - p.px) + Math.abs(ty - p.py) > 0.45) moving = true;
        }
        ctx.moveTo(p.px + p.r, p.py);
        ctx.arc(p.px, p.py, p.r, 0, TAU);
      }
      ctx.fill();
    }

    for (const wave of waves) {
      const opacity = Math.max(0, 1 - wave.radius / wave.limit) * 0.25;
      ctx.strokeStyle = `rgba(255,177,104,${opacity})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, TAU);
      ctx.stroke();
    }
    waves = waves.filter(wave => wave.radius < wave.limit);
    if (!force) settled = !pointer && !waves.length && !moving;
    if (particles.length && !canvas.hasAttribute('data-ready')) canvas.dataset.ready = 'true';
  }

  function tick(time) {
    frame = 0;
    const elapsed = time - previousTime;
    if (elapsed >= 30 || !previousTime) {
      const dt = previousTime ? Math.min(2.5, elapsed / (1000 / 60)) : 1;
      previousTime = time;
      draw(dt);
    }
    schedule();
  }

  function schedule() {
    if (!frame && !disposed && visible && !document.hidden && !motion.matches
        && width && height && (!form.text || !settled || waves.length)) {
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
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    waves = [];
    rebuild(false);
  }

  function position(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  canvas.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch') return;
    pointer = position(event);
    settled = false;
    schedule();
  }, options);
  canvas.addEventListener('pointerleave', () => { pointer = null; }, options);
  canvas.addEventListener('pointercancel', () => { pointer = null; touchStart = null; }, options);
  canvas.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) touchStart = position(event);
  }, options);
  canvas.addEventListener('pointerup', event => {
    if (motion.matches || !event.isPrimary || event.button !== 0 || !touchStart) return;
    const point = position(event);
    const moved = Math.hypot(point.x - touchStart.x, point.y - touchStart.y);
    touchStart = null;
    if (moved > 12) return;
    const limit = Math.hypot(width, height);
    waves = [...waves.slice(-2), { ...point, radius: 0, previous: 0, limit }];
    settled = false;
    schedule();
  }, options);

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) pointer = null;
    resume();
  });
  viewport.observe(canvas);
  document.addEventListener('visibilitychange', resume, options);
  motion.addEventListener('change', () => {
    pointer = null;
    waves = [];
    phase = 0;
    rebuild(false);
    resume();
  }, options);
  resize();

  return {
    setForm(next) {
      if (disposed || (next.text === form.text && next.shape === form.shape)) return;
      form = next;
      rebuild(!motion.matches && visible);
    },
    destroy() {
      disposed = true;
      events.abort();
      observer.disconnect();
      viewport.disconnect();
      cancelAnimationFrame(frame);
    }
  };
}
