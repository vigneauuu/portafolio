const TAU = Math.PI * 2;

// Cool phosphor-sapphire palette for Matías's workbench screens (zero copper/terracotta)
const PHOSPHOR = [
  '#1b3a63', '#214d80', '#27629e', '#2d79bc', '#3692d4', '#44aadf',
  '#4cc2dc', '#52d4cf', '#5eead4', '#86f2df', '#b4f8ec', '#e2fcf8'
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

// 3D harmonic oscilloscope ribbon — represents telecommunications, signals, and revived screens.
function signalTargets(width, height) {
  const surface = [];
  const shortSide = Math.min(width, height);
  const cols = Math.round(clamp(width * 0.22, 68, 148));
  const rows = Math.round(clamp(shortSide * 0.072, 16, 30));
  const pitch = 0.56;
  const yaw = -0.24;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (let i = 0; i < cols; i++) {
    const u = (i / (cols - 1)) * 2 - 1; // -1 .. 1
    const envelope = Math.cos(u * Math.PI * 0.46) ** 0.72;
    const waveA = Math.sin(u * Math.PI * 2.25) * 0.48 * envelope;
    const waveB = Math.cos(u * Math.PI * 1.5) * 0.28 * envelope;

    for (let j = 0; j < rows; j++) {
      const v = (j / (rows - 1)) * 2 - 1; // -1 .. 1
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
      const tone = clamp(0.24 + 0.46 * crest + 0.34 * (pz + 0.7) / 1.4, 0.05, 1);
      surface.push({ x: rx, y: py, z: pz, tone });
      minX = Math.min(minX, rx);
      maxX = Math.max(maxX, rx);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
  }

  const scale = Math.min(width * 0.86 / (maxX - minX), height * 0.72 / (maxY - minY));
  const ox = (width - (maxX + minX) * scale) / 2;
  const oy = (height - (maxY + minY) * scale) / 2;
  const baseR = clamp(scale * 0.011, 0.85, 1.55);

  return surface.map(p => ({
    x: ox + p.x * scale,
    y: oy + p.y * scale,
    z: p.z * scale,
    r: baseR * (0.72 + 0.48 * p.tone),
    ink: Math.round(p.tone * (PHOSPHOR.length - 1))
  }));
}

// Quiet full-width horizontal oscilloscope band for the section divider
function horizonTargets(width, height) {
  const dots = [];
  const stepX = clamp(width / 115, 7, 13);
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
      const tone = clamp(0.18 + 0.76 * centerGlow * edgeFade, 0.05, 1);
      dots.push({
        x, y, z: f * 18,
        r: (0.85 + 0.65 * centerGlow) * (0.7 + 0.3 * edgeFade),
        ink: Math.round(tone * (PHOSPHOR.length - 1))
      });
    }
  }
  return dots;
}

// Geometric MV monogram in particles for the closing contact band
function monogramTargets(width, height) {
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

  pen.strokeStyle = '#ffffff';
  pen.lineCap = 'square';
  pen.lineJoin = 'miter';
  pen.lineWidth = s * 0.088;
  pen.beginPath();
  pen.moveTo(px(9), py(47));
  pen.lineTo(px(9), py(18));
  pen.lineTo(px(21), py(35));
  pen.lineTo(px(33), py(18));
  pen.lineTo(px(33), py(47));
  pen.stroke();

  pen.strokeStyle = '#00ffcc';
  pen.lineWidth = s * 0.082;
  pen.beginPath();
  pen.moveTo(px(41), py(29));
  pen.lineTo(px(48.5), py(47));
  pen.lineTo(px(56), py(29));
  pen.stroke();

  pen.fillStyle = '#00ffcc';
  pen.beginPath();
  pen.arc(px(52.5), py(16), s * 0.058, 0, TAU);
  pen.fill();

  const pixels = pen.getImageData(0, 0, width, height).data;
  const step = clamp(s / 36, 3.2, 5.2);
  const dots = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const idx = (Math.floor(y) * width + Math.floor(x)) * 4;
      if (pixels[idx + 3] < 110) continue;
      const isAccent = pixels[idx] < 80;
      const tone = isAccent
        ? clamp(0.76 + (1 - y / height) * 0.22, 0.72, 1)
        : clamp(0.28 + (1 - y / height) * 0.42 + Math.sin(x * 0.09) * 0.08, 0.2, 0.72);
      dots.push({
        x, y, z: isAccent ? 10 : -6,
        r: step * 0.36,
        ink: Math.round(tone * (PHOSPHOR.length - 1))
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
  const step = clamp(Math.min(size * 0.056, width / 128), 2.1, 4.8);
  const dots = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] < 130) continue;
      const tone = clamp(0.46 + (0.55 - y / height) * 0.55 + Math.sin(x / width * 5) * 0.14, 0.14, 1);
      dots.push({ x, y, z: 0, r: step * 0.36, ink: Math.round(tone * (PHOSPHOR.length - 1)) });
    }
  }
  return dots;
}

export function createParticleField(canvas, initial = { shape: 'signal' }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setForm() {}, pulse() {}, destroy() {} };

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const inks = PHOSPHOR.map(() => []);
  let form = initial, width = 0, height = 0, dpr = 1;
  let particles = [], waves = [], pointer = null;
  let visible = false, disposed = false, frame = 0, previousTime = 0, phase = 0;
  let settled = true, touchStart = null, touchTimer = 0;

  function buildTargets() {
    if (form.text) return textTargets(form.text, width, height);
    if (form.shape === 'horizon') return horizonTargets(width, height);
    if (form.shape === 'monogram') return monogramTargets(width, height);
    return signalTargets(width, height);
  }

  function rebuild(animate) {
    if (!width || !height) return;
    const targets = buildTargets();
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

  function hasAmbientDrift() {
    return !form.text && !motion.matches && (form.shape === 'signal' || form.shape === 'horizon');
  }

  function draw(dt, force = false) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    phase += dt * 0.018;
    const ambient = hasAmbientDrift();
    const drift = ambient ? Math.sin(phase * 0.42) * 0.075 : 0;
    const reach = clamp(Math.min(width, height) * 0.28, 36, 102);
    const damping = Math.pow(0.80, dt);
    let moving = false;

    for (const wave of waves) {
      wave.previous = wave.radius;
      wave.radius += dt * Math.max(6.5, Math.min(width, height) * 0.032);
    }

    for (let ink = 0; ink < inks.length; ink++) {
      ctx.fillStyle = PHOSPHOR[ink];
      ctx.beginPath();
      for (const p of inks[ink]) {
        const waveY = form.shape === 'horizon' && ambient
          ? Math.sin(phase * 0.9 + p.x * 0.018) * 2.2
          : 0;
        const tx = p.x + drift * p.z;
        const ty = p.y + drift * p.z * 0.32 + waveY;

        if (settled || motion.matches) {
          p.px = tx;
          p.py = ty;
        } else {
          p.vx += (tx - p.px) * 0.064 * dt;
          p.vy += (ty - p.py) * 0.064 * dt;
          if (pointer) {
            const dx = p.px - pointer.x, dy = p.py - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < reach && distance > 0.1) {
              const push = (1 - distance / reach) ** 2 * 7.6 * dt / distance;
              p.vx += dx * push;
              p.vy += dy * push;
            }
          }
          for (const wave of waves) {
            const dx = p.px - wave.x, dy = p.py - wave.y;
            const distance = Math.hypot(dx, dy);
            if (distance >= wave.previous && distance < wave.radius && distance > 0.1) {
              const push = (1 - distance / wave.limit) * 7.2 / distance;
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
        ctx.moveTo(p.px + p.r, p.py);
        ctx.arc(p.px, p.py, p.r, 0, TAU);
      }
      ctx.fill();
    }

    for (const wave of waves) {
      const opacity = Math.max(0, 1 - wave.radius / wave.limit) * 0.28;
      ctx.strokeStyle = `rgba(94, 234, 212, ${opacity})`;
      ctx.lineWidth = 0.9;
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
    if (elapsed >= 28 || !previousTime) {
      const dt = previousTime ? Math.min(2.4, elapsed / (1000 / 60)) : 1;
      previousTime = time;
      draw(dt);
    }
    schedule();
  }

  function schedule() {
    if (!frame && !disposed && visible && !document.hidden && !motion.matches
        && width && height && (hasAmbientDrift() || !settled || waves.length)) {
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

  function emitWave(point) {
    if (motion.matches || !width || !height) return;
    const limit = Math.hypot(width, height) * 0.85;
    waves = [...waves.slice(-2), { ...point, radius: 0, previous: 0, limit }];
    settled = false;
    schedule();
  }

  // Responsive to mouse hover AND thumb brush/touch while preserving vertical scroll!
  canvas.addEventListener('pointermove', event => {
    if (motion.matches) return;
    pointer = position(event);
    settled = false;
    if (event.pointerType === 'touch') {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => { pointer = null; }, 240);
    }
    schedule();
  }, options);

  canvas.addEventListener('pointerleave', () => { pointer = null; }, options);
  canvas.addEventListener('pointercancel', () => { pointer = null; touchStart = null; }, options);

  canvas.addEventListener('pointerdown', event => {
    if (motion.matches || !event.isPrimary) return;
    const pt = position(event);
    if (event.button === 0 || event.pointerType === 'touch') {
      touchStart = pt;
      if (event.pointerType === 'touch') {
        pointer = pt;
        settled = false;
        clearTimeout(touchTimer);
        touchTimer = setTimeout(() => { pointer = null; }, 280);
        schedule();
      }
    }
  }, options);

  canvas.addEventListener('pointerup', event => {
    if (motion.matches || !event.isPrimary || !touchStart) return;
    const pt = position(event);
    const moved = Math.hypot(pt.x - touchStart.x, pt.y - touchStart.y);
    touchStart = null;
    if (event.pointerType === 'touch') pointer = null;
    if (moved > 18) return;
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
    phase = 0;
    rebuild(false);
    resume();
  }, options);

  resize();
  // Ensure font-rendered text targets crisp up once web fonts settle
  document.fonts?.ready.then(() => {
    if (!disposed && form.text) rebuild(false);
  });

  return {
    setForm(next) {
      if (disposed || (next.text === form.text && next.shape === form.shape)) return;
      form = next;
      rebuild(!motion.matches && visible);
    },
    pulse() {
      if (!disposed && width && height) emitWave({ x: width / 2, y: height / 2 });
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
