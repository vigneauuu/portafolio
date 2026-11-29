// Interactive Molecular Text Assembly Engine (HTML5 Canvas 2D, O(N) spatial bonds, 60fps).

export function createMolecularHero(canvas, words, onWordChange) {
  const ctx = canvas.getContext('2d', { alpha: true });
  const offscreen = document.createElement('canvas');
  const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let currentIndex = 0;
  let particles = [];
  let ambient = [];
  let shockwaves = [];
  let rafId = 0;
  let frame = 0;
  let isVisible = true;

  const pointer = { x: -9999, y: -9999, active: false, radius: 118 };

  const PALETTE = [
    { r: 238, g: 245, b: 250 }, // ice white
    { r: 226, g: 236, b: 245 }, // silver
    { r: 52, g: 211, b: 153 },  // emerald
    { r: 56, g: 189, b: 248 }   // cyan
  ];

  function pickColor() {
    const roll = Math.random();
    if (roll < 0.56) return PALETTE[0];
    if (roll < 0.72) return PALETTE[1];
    if (roll < 0.90) return PALETTE[2];
    return PALETTE[3];
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.round(rect.width);
    height = Math.round(rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    offscreen.width = width;
    offscreen.height = height;
    initAmbient();
    return true;
  }

  function initAmbient() {
    const count = Math.min(48, Math.max(20, Math.floor(width / 26)));
    ambient = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.24,
      r: 0.9 + Math.random() * 1.4,
      alpha: 0.12 + Math.random() * 0.24,
      color: Math.random() < 0.65 ? PALETTE[2] : PALETTE[3]
    }));
  }

  function sampleWord(wordObj) {
    if (!width || !height) return [];
    offCtx.clearRect(0, 0, width, height);

    const text = wordObj.text;
    const maxTextWidth = width * 0.88;
    let fontSize = Math.min(108, Math.max(34, Math.floor(width / (text.length * 0.66))));

    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    offCtx.fillStyle = '#ffffff';

    // Shrink font until headline fits comfortably with margin
    while (fontSize > 26) {
      offCtx.font = `700 ${fontSize}px "Space Grotesk", Inter, system-ui, sans-serif`;
      if (offCtx.measureText(text).width <= maxTextWidth) break;
      fontSize -= 2;
    }

    const centerY = height * 0.5;
    offCtx.fillText(text, width / 2, centerY);

    const img = offCtx.getImageData(0, 0, width, height).data;
    const step = width < 560 ? 3 : 4;
    const points = [];

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const alpha = img[(y * width + x) * 4 + 3];
        if (alpha > 130) {
          points.push({ x, y, isSub: false });
        }
      }
    }

    // Cap particle budget gracefully for dense, legible letters at 60fps
    const maxBudget = width < 600 ? 850 : 1450;
    if (points.length > maxBudget) {
      const stride = points.length / maxBudget;
      const reduced = [];
      for (let i = 0; i < maxBudget; i++) {
        reduced.push(points[Math.floor(i * stride)]);
      }
      return reduced;
    }
    return points;
  }

  function applyTargets(points, initialBurst = false) {
    // Shuffle targets lightly so morph transitions feel like organic molecular recombination
    const shuffled = [...points];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const nextParticles = [];
    for (let i = 0; i < shuffled.length; i++) {
      const pt = shuffled[i];
      const existing = particles[i];
      if (existing && !initialBurst) {
        existing.tx = pt.x;
        existing.ty = pt.y;
        existing.isSub = pt.isSub;
        existing.vx += (Math.random() - 0.5) * 4.2;
        existing.vy += (Math.random() - 0.5) * 4.2;
        nextParticles.push(existing);
      } else {
        const angle = Math.random() * Math.PI * 2;
        const spread = initialBurst ? 45 + Math.random() * Math.min(width, 260) * 0.75 : 24 + Math.random() * 60;
        const startX = reducedMotion ? pt.x : pt.x + Math.cos(angle) * spread;
        const startY = reducedMotion ? pt.y : pt.y + Math.sin(angle) * spread;
        nextParticles.push({
          x: startX,
          y: startY,
          tx: pt.x,
          ty: pt.y,
          vx: 0,
          vy: 0,
          size: pt.isSub ? 1.15 : 1.35 + Math.random() * 0.95,
          color: pt.isSub ? PALETTE[2] : pickColor(),
          phase: Math.random() * Math.PI * 2,
          energy: initialBurst ? 0.65 : 0,
          isSub: pt.isSub
        });
      }
    }
    particles = nextParticles;
  }

  function setWord(index, initial = false) {
    currentIndex = ((index % words.length) + words.length) % words.length;
    const pts = sampleWord(words[currentIndex]);
    applyTargets(pts, initial);
    if (onWordChange) onWordChange(currentIndex);
    if (reducedMotion) renderFrame();
  }

  function triggerPulse(cx, cy) {
    if (reducedMotion) return;
    shockwaves.push({ x: cx, y: cy, radius: 8, maxRadius: Math.max(width, height) * 0.55, alpha: 0.65 });
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 240) {
        const power = (1 - dist / 240) * 14;
        p.vx += (dx / dist) * power + (Math.random() - 0.5) * 2;
        p.vy += (dy / dist) * power + (Math.random() - 0.5) * 2;
        p.energy = Math.min(1, p.energy + 0.85);
      }
    }
  }

  function renderFrame() {
    frame++;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // 1. Subtle ambient floating molecules
    for (let i = 0; i < ambient.length; i++) {
      const a = ambient[i];
      if (!reducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0) a.x = width;
        if (a.x > width) a.x = 0;
        if (a.y < 0) a.y = height;
        if (a.y > height) a.y = 0;
      }
      ctx.beginPath();
      ctx.fillStyle = `rgba(${a.color.r},${a.color.g},${a.color.b},${a.alpha})`;
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Expanding radial shockwave rings on click
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += 11;
      sw.alpha *= 0.91;
      if (sw.alpha < 0.015 || sw.radius > sw.maxRadius) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.strokeStyle = `rgba(52, 211, 153, ${sw.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Update molecular particle physics + spatial bucket for O(N) covalent bond drawing
    const cellSize = 18;
    const cols = Math.ceil(width / cellSize) + 1;
    const grid = new Map();
    const t = frame * 0.025;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reducedMotion) {
        // Gentle sub-pixel breathing around crystal lattice home
        const breathX = Math.cos(t + p.phase) * 0.55;
        const breathY = Math.sin(t * 1.15 + p.phase) * 0.55;
        const homeX = p.tx + breathX;
        const homeY = p.ty + breathY;

        p.vx += (homeX - p.x) * 0.082;
        p.vy += (homeY - p.y) * 0.082;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const rSq = pointer.radius * pointer.radius;
          if (distSq < rSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const norm = 1 - dist / pointer.radius;
            const force = norm * norm * 9.5;
            // Repel + subtle molecular swirl
            p.vx += (dx / dist) * force - (dy / dist) * norm * 1.2;
            p.vy += (dy / dist) * force + (dx / dist) * norm * 1.2;
            p.energy = Math.min(1, p.energy + norm * 0.4);
          }
        }

        p.vx *= 0.80;
        p.vy *= 0.80;
        p.x += p.vx;
        p.y += p.vy;
        p.energy *= 0.93;
      }

      const gx = Math.floor(p.x / cellSize);
      const gy = Math.floor(p.y / cellSize);
      const key = gy * cols + gx;
      let bucket = grid.get(key);
      if (!bucket) {
        bucket = [];
        grid.set(key, bucket);
      }
      if (bucket.length < 4) bucket.push(p);
    }

    // 4. Draw delicate covalent molecular filaments between neighboring particles
    const maxBondDist = 14.5;
    const maxBondSq = maxBondDist * maxBondDist;
    ctx.lineWidth = 0.7;

    for (let i = 0; i < particles.length; i += 2) {
      const p = particles[i];
      if (p.isSub) continue;
      const gx = Math.floor(p.x / cellSize);
      const gy = Math.floor(p.y / cellSize);
      let links = 0;
      for (let ox = 0; ox <= 1 && links < 2; ox++) {
        for (let oy = 0; oy <= 1 && links < 2; oy++) {
          const bucket = grid.get((gy + oy) * cols + (gx + ox));
          if (!bucket) continue;
          for (let j = 0; j < bucket.length && links < 2; j++) {
            const q = bucket[j];
            if (q === p || q.isSub) continue;
            const dx = q.x - p.x;
            const dy = q.y - p.y;
            const dSq = dx * dx + dy * dy;
            if (dSq > 9 && dSq < maxBondSq) {
              const boost = Math.max(p.energy, q.energy);
              const alpha = (1 - Math.sqrt(dSq) / maxBondDist) * (0.18 + boost * 0.42);
              ctx.strokeStyle =
                boost > 0.2
                  ? `rgba(52, 211, 153, ${alpha.toFixed(3)})`
                  : `rgba(148, 210, 200, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
              links++;
            }
          }
        }
      }
    }

    // 5. Render crisp luminous molecules
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const e = p.energy;
      const r = Math.min(255, Math.round(p.color.r + (52 - p.color.r) * e * 0.6));
      const g = Math.min(255, Math.round(p.color.g + (245 - p.color.g) * e * 0.6));
      const b = Math.min(255, Math.round(p.color.b + (200 - p.color.b) * e * 0.5));
      const radius = p.size + e * 1.15;
      const alpha = p.isSub ? 0.72 + e * 0.25 : 0.86 + e * 0.14;

      if (e > 0.25) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(52, 211, 153, ${(e * 0.24).toFixed(3)})`;
        ctx.arc(p.x, p.y, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    if (isVisible && !reducedMotion) renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  function handlePointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  }

  function handlePointerLeave() {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  }

  function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    triggerPulse(e.clientX - rect.left, e.clientY - rect.top);
  }

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('click', handleClick);

  const ro = new ResizeObserver(() => {
    if (resize()) setWord(currentIndex, false);
  });
  ro.observe(canvas);

  const io = new IntersectionObserver(entries => {
    isVisible = entries[0]?.isIntersecting ?? true;
  });
  io.observe(canvas);

  // Wait for custom web fonts so Space Grotesk & JetBrains Mono render accurately
  Promise.resolve(document.fonts?.ready).finally(() => {
    if (resize()) {
      setWord(0, true);
      if (!reducedMotion) loop();
    }
  });

  return {
    setWord: idx => setWord(idx, false),
    pulseCenter: () => triggerPulse(width / 2, height / 2),
    destroy: () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    }
  };
}
