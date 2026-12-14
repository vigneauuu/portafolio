const { cos, sin, hypot } = Math;
const TAU = 2 * Math.PI;
const WIDTH = 620;
const HEIGHT = 490;
const palette = ['#81152e', '#c01437', '#f31a3d', '#ff4052', '#ff6d70', '#ff9790', '#ffb7ac', '#ffdfc9', '#fff7ee'];

function trefoil(compact) {
  const samples = compact ? 60 : 78;
  const count = compact ? 24 : 33;
  const points = Array.from({ length: samples * 6 }, (_, i) => {
    const t = i * TAU / (samples * 6);
    return {
      t,
      px: sin(t) + 2 * sin(2 * t),
      py: cos(t) - 2 * cos(2 * t),
      pz: 1.06 * sin(3 * t)
    };
  });

  // Primero se dibujan los tres arcos del fondo. Cada par comparte un extremo.
  const arcs = [1, 3, 5, 0, 2, 4].map(n => Array.from(
    { length: samples + 1 }, (_, i) => points[(n * samples + i) % points.length]
  ));
  const strands = Array.from({ length: count }, (_, i) => ({
    c: cos(TAU * i / count),
    s: sin(TAU * i / count),
    connected: i % 3 === 0
  }));
  return { points, arcs, strands, compact };
}

function project(points, time, dx, dy) {
  const yaw = -.12 + dx * .11 + .07 * sin(time * .4);
  const pitch = .19 - dy * .105 + .06 * sin(time * .5);
  const roll = -.39 + .055 * sin(time * .34);
  const cosY = cos(yaw), sinY = sin(yaw);
  const cosP = cos(pitch), sinP = sin(pitch);
  const cosR = cos(roll), sinR = sin(roll);
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;

  for (const p of points) {
    const x = p.px * cosY + p.pz * sinY;
    const z = -p.px * sinY + p.pz * cosY;
    const y = p.py * cosP + z * sinP;
    p.z = -p.py * sinP + z * cosP;
    const scale = 12 / (12 - p.z);
    p.x = scale * (x * cosR + y * sinR);
    p.y = scale * (y * cosR - x * sinR);
    p.r = scale * (.45 + .059 * sin(3 * p.t + time * .45));
    p.s = sin(p.t - .19 * time);
    p.c = cos(p.t - .19 * time);
    left = Math.min(left, p.x - p.r);
    right = Math.max(right, p.x + p.r);
    top = Math.min(top, p.y - p.r);
    bottom = Math.max(bottom, p.y + p.r);
  }

  // Mantener los márgenes del nudo estables mientras gira entre los iconos.
  const sx = WIDTH * .72 / (right - left);
  const sy = HEIGHT * .79 / (bottom - top);
  for (const p of points) {
    p.x = (p.x - (right + left) / 2) * sx;
    p.y = (p.y - (bottom + top) / 2) * sy;
    p.r *= (sx + sy) / 2;
  }

  points.forEach((p, i) => {
    const prev = points[(i + points.length - 1) % points.length];
    const next = points[(i + 1) % points.length];
    const tx = next.x - prev.x, ty = next.y - prev.y;
    const tz = (next.z - prev.z) * sx;
    const length = hypot(tx, ty);
    p.nx = ty * p.r / length;
    p.ny = -tx * p.r / length;
    p.slope = tz / hypot(length, tz) * sin(3 * p.t) ** 2 * .9;
    p.depth = Math.min(1, Math.max(.05, .54 + p.z * .38));
    p.light = (.13 + 1.15 * p.depth) * (.86 + .14 * cos(5 * p.t - time * .65 - 1));
  });
}

// El halo se calcula a baja resolución para evitar filtros por partícula.
function drawGlow(ctx, glow, points) {
  glow.clearRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT);
  glow.beginPath();
  for (let i = 0; i < points.length; i += 6) glow.lineTo(points[i].x, points[i].y);
  glow.closePath();
  for (const width of [72, 95, 118, 152, 185]) {
    glow.lineWidth = width;
    glow.globalAlpha = .09 * ((200 - width) / 128) ** 2;
    glow.stroke();
  }
  ctx.drawImage(glow.canvas, -WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT);
}

function drawArc(ctx, arc, { strands, compact }) {
  const last = arc.length - 1;
  const a = arc[0], b = arc[last];
  const shade = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  const light = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  for (const stop of [0, .5, 1]) {
    const depth = arc[last * stop].depth;
    shade.addColorStop(stop, `rgba(${Math.round(12 + 42 * depth)},4,18,.985)`);
    light.addColorStop(stop, `rgba(255,45,49,${.09 + .81 * depth ** 2})`);
  }

  ctx.beginPath();
  for (const p of arc) ctx.lineTo(p.x + p.nx, p.y + p.ny);
  for (let i = last; i >= 0; i--) {
    const p = arc[i];
    ctx.lineTo(p.x - p.nx, p.y - p.ny);
  }
  ctx.closePath();
  ctx.fillStyle = shade;
  ctx.fill();

  // Agrupar todas las hebras de luz del arco en un solo trazo.
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  for (const strand of strands) {
    for (let i = 0; i <= last; i++) {
      const p = arc[i];
      const r = strand.c * p.c - strand.s * p.s;
      const z = strand.s * p.c + strand.c * p.s;
      const x = p.x + r * p.nx + p.slope * z * p.ny;
      const y = p.y + r * p.ny - p.slope * z * p.nx;
      if (strand.connected && i % 3 === 0) {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      if (i === last) continue;
      const intensity = (.6 + .4 * z) * p.light;
      const d = compact ? .72 + 1.58 * intensity : .54 + 1.4 * intensity;
      ctx.fillStyle = palette[Math.min(palette.length - 1, Math.round(9 * intensity))];
      ctx.fillRect(x - d / 2, y - d / 2, d, d);
    }
  }
  ctx.strokeStyle = light;
  ctx.lineWidth = compact ? 2.1 : 1.7;
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

export function initConstellation(canvas) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const glow = document.createElement('canvas').getContext('2d');
  if (glow) {
    glow.canvas.width = 41;
    glow.canvas.height = 33;
    glow.setTransform(41 / WIDTH, 0, 0, 33 / HEIGHT, 20.5, 16.5);
    glow.lineJoin = 'round';
    glow.strokeStyle = '#ff1938';
  }

  const hero = canvas.closest('.intro-hero') || canvas;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let mesh, frame, visible = false, last = 0, elapsed = 0;
  let dx = 0, dy = 0, goalX = 0, goalY = 0;

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / WIDTH, canvas.height / HEIGHT);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    ctx.lineJoin = 'round';
    project(mesh.points, elapsed, dx, dy);
    if (glow) drawGlow(ctx, glow, mesh.points);
    for (const arc of mesh.arcs) drawArc(ctx, arc, mesh);
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < 31) return;
    const step = Math.min(.08, (now - last) * .001);
    last = now;
    elapsed += step;
    const decay = 1 - Math.exp(-4 * step);
    dx += decay * (goalX - dx);
    dy += decay * (goalY - dy);
    draw();
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden || !mesh || !canvas.width || !canvas.height) return;
    draw();
    canvas.dataset.ready = 'true';
    last = performance.now();
    if (!reduced.matches) frame = requestAnimationFrame(animate);
  }

  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    const ratio = Math.min(devicePixelRatio, 2, 1024 / Math.max(width, height, 1));
    const compact = width < 470;
    if (mesh?.compact !== compact) mesh = trefoil(compact);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    sync();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);

  hero.addEventListener('pointermove', event => {
    if (!visible || reduced.matches || event.pointerType === 'touch') return;
    const box = hero.getBoundingClientRect();
    goalX = 2 * (event.clientX - box.left) / box.width - 1;
    goalY = 2 * (event.clientY - box.top) / box.height - 1;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { goalX = 0; goalY = 0; });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
}
