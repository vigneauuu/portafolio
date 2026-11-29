import { $, escapeHTML } from './dom.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function quadPoint(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
  };
}

export function initCourtDemo({ geometry, spots }) {
  const svg = $('#court-svg');
  const spotsEl = $('#court-spots');
  const shootBtn = $('#court-shoot');
  const statusEl = $('#court-status');
  const arcEl = $('#shot-arc');
  const originRing = $('#shot-origin-ring');
  const originDot = $('#shot-origin-dot');
  const ballEl = $('#court-ball');
  const hoopPulse = $('#hoop-pulse');

  if (!svg || !arcEl || !ballEl || !spots.length) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { hoopX, hoopY, arcCenterX, arcCenterY, threePtRadius, cornerLeftX, cornerRightX, cornerEndY } = geometry;

  let activeSpotId = spots[0].id;
  let currentPos = { x: spots[0].x, y: spots[0].y };
  let animFrame = 0;

  function isThreePointer(x, y) {
    if (y <= cornerEndY) {
      return x <= cornerLeftX || x >= cornerRightX;
    }
    return Math.hypot(x - arcCenterX, y - arcCenterY) > threePtRadius;
  }

  function metersFromHoop(x, y) {
    // 176 SVG units ≈ 6.75 m FIBA three-point radius
    const pxDist = Math.hypot(x - hoopX, y - hoopY);
    return (pxDist / threePtRadius) * 6.75;
  }

  function computeCurve(start) {
    const end = { x: hoopX, y: hoopY };
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    // Lift the control point cleanly so the shot arc curves naturally toward the basket
    const sideBend = (start.x - hoopX) * 0.22;
    const lift = clamp(dist * 0.24, 24, 58);
    const ctrl = {
      x: clamp(midX + sideBend, 28, 412),
      y: clamp(midY - lift, 18, 248)
    };
    return { start, ctrl, end, dist };
  }

  function setBallAt(pt, scale = 1, rot = -18) {
    ballEl.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)})`);
  }

  function renderStaticShot(pos, shotLabel) {
    const { start, ctrl, end } = computeCurve(pos);
    arcEl.setAttribute('d', `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
    originRing?.setAttribute('cx', start.x.toFixed(1));
    originRing?.setAttribute('cy', start.y.toFixed(1));
    originDot?.setAttribute('cx', start.x.toFixed(1));
    originDot?.setAttribute('cy', start.y.toFixed(1));

    const restingPt = quadPoint(start, ctrl, end, 0.45);
    setBallAt(restingPt, 1, -18);

    const pts = isThreePointer(pos.x, pos.y) ? '3 pts' : '2 pts';
    const meters = metersFromHoop(pos.x, pos.y).toFixed(1).replace('.', ',');
    if (statusEl) {
      statusEl.textContent = `${shotLabel} · ${pts} · ${meters} m al aro`;
    }
  }

  function triggerHoopSwish() {
    if (!hoopPulse || motion.matches) return;
    hoopPulse.classList.remove('swish');
    void hoopPulse.getBoundingClientRect();
    hoopPulse.classList.add('swish');
  }

  function launchShot(pos, shotLabel) {
    cancelAnimationFrame(animFrame);
    currentPos = pos;
    const { start, ctrl, end, dist } = computeCurve(pos);
    arcEl.setAttribute('d', `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
    originRing?.setAttribute('cx', start.x.toFixed(1));
    originRing?.setAttribute('cy', start.y.toFixed(1));
    originDot?.setAttribute('cx', start.x.toFixed(1));
    originDot?.setAttribute('cy', start.y.toFixed(1));

    const pts = isThreePointer(pos.x, pos.y) ? '3 pts' : '2 pts';
    const meters = metersFromHoop(pos.x, pos.y).toFixed(1).replace('.', ',');

    if (motion.matches) {
      const restingPt = quadPoint(start, ctrl, end, 0.45);
      setBallAt(restingPt, 1, -18);
      if (statusEl) statusEl.textContent = `${shotLabel} · ${pts} · ${meters} m al aro`;
      return;
    }

    const duration = clamp(460 + dist * 1.45, 520, 780);
    const t0 = performance.now();
    if (statusEl) statusEl.textContent = `Tiro desde ${shotLabel.toLowerCase()} · ${pts} · ${meters} m`;

    function step(now) {
      const raw = clamp((now - t0) / duration, 0, 1);
      // Smooth ease-out-in parabolic flight feel
      const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const pt = quadPoint(start, ctrl, end, t);
      // Perspective lift: ball appears slightly closer to overhead camera near the peak, then drops into rim
      const heightArc = Math.sin(raw * Math.PI);
      const scale = 0.88 + heightArc * 0.34 - raw * 0.24;
      const rot = -18 + raw * 210;
      setBallAt(pt, scale, rot);

      if (raw < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        triggerHoopSwish();
        if (statusEl) statusEl.textContent = `Anotado (${pts}) · ${shotLabel} · ${meters} m`;
      }
    }

    animFrame = requestAnimationFrame(step);
  }

  function updateSpotButtons() {
    if (!spotsEl) return;
    for (const btn of spotsEl.querySelectorAll('[data-spot]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.spot === activeSpotId));
    }
  }

  if (spotsEl) {
    spotsEl.innerHTML = spots.map((spot, i) => `
      <button type="button" class="court-spot-btn" data-spot="${escapeHTML(spot.id)}" aria-pressed="${i === 0}">
        ${escapeHTML(spot.label)}
      </button>
    `).join('');

    spotsEl.addEventListener('click', event => {
      const btn = event.target.closest('[data-spot]');
      if (!btn) return;
      const spot = spots.find(s => s.id === btn.dataset.spot);
      if (!spot) return;
      activeSpotId = spot.id;
      updateSpotButtons();
      launchShot({ x: spot.x, y: spot.y }, spot.label);
    });
  }

  shootBtn?.addEventListener('click', () => {
    const spot = spots.find(s => s.id === activeSpotId);
    launchShot(currentPos, spot ? spot.label : 'Cancha');
  });

  // Tap or click anywhere on the half-court to shoot from that exact point
  let downPt = null;
  svg.addEventListener('pointerdown', event => {
    if (event.isPrimary) downPt = { x: event.clientX, y: event.clientY };
  }, { passive: true });

  svg.addEventListener('pointerup', event => {
    if (!event.isPrimary || !downPt) return;
    const moved = Math.hypot(event.clientX - downPt.x, event.clientY - downPt.y);
    downPt = null;
    if (moved > 14) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clamp(((event.clientX - rect.left) / rect.width) * 440, 24, 416);
    const y = clamp(((event.clientY - rect.top) / rect.height) * 276, 56, 256);
    activeSpotId = '';
    updateSpotButtons();
    launchShot({ x, y }, 'Punto libre');
  }, { passive: true });

  renderStaticShot(currentPos, spots[0].label);
}
