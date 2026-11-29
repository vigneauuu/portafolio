import { $ } from './dom.js';

const TAU = Math.PI * 2;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function initCourtDemo(cfg) {
  const canvas = $('#court-canvas');
  const scoreEl = $('#court-score');
  const noteEl = $('#court-note');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const {
    width: W, height: H, floorY, ballRadius: R,
    rimY, rimLeft, rimRight, backboardX, backboardTop, backboardBottom,
    threePtX, freeThrowX, defaultX, defaultY,
    gravity, maxPull, maxSpeed
  } = cfg;

  const rimPosts = [
    { x: rimLeft, y: rimY, r: 2.6 },
    { x: rimRight, y: rimY, r: 2.6 }
  ];

  let dpr = 1;
  let state = 'ready'; // 'ready' | 'aiming' | 'flying'
  let launchPos = { x: defaultX, y: defaultY };
  let ball = { x: defaultX, y: defaultY, vx: 0, vy: 0, angle: -0.3, spin: 0 };
  let aimVec = { vx: 0, vy: 0, pullX: defaultX, pullY: defaultY, power: 0 };
  let activePointerId = null;
  let pointerDownPt = null;
  let startedNearBall = false;
  let hasInteracted = false;

  // Shot & scoring state
  let score = 0;
  let streak = 0;
  let shotScored = false;
  let touchedRimOrBoard = false;
  let shotWorth = 3;
  let settleTimer = 0;
  let trail = [];
  let popups = [];
  let netSwing = 0;
  let netVel = 0;

  // Keyboard aim state (for keyboard-only accessibility)
  let kbAngleDeg = 53;
  let kbPower = 0.78;

  let rafId = 0;
  let prevTime = 0;

  function worthAt(x) {
    return x < threePtX ? 3 : 2;
  }

  function updateScoreUI(note = '') {
    if (scoreEl) {
      scoreEl.textContent = streak >= 2 ? `${score} pts · ×${streak}` : `${score} pts`;
    }
    if (noteEl && note !== null) {
      noteEl.textContent = note;
    }
  }

  function resetToLaunch(pos = launchPos) {
    launchPos = {
      x: clamp(pos.x, 30, rimLeft - 24),
      y: clamp(pos.y, 132, floorY - R - 18)
    };
    ball = { x: launchPos.x, y: launchPos.y, vx: 0, vy: 0, angle: -0.3, spin: 0 };
    state = 'ready';
    shotScored = false;
    touchedRimOrBoard = false;
    settleTimer = 0;
    trail = [];
    if (motion.matches) popups = [];
    shotWorth = worthAt(launchPos.x);
    render();
  }

  function launchVelocityFromPull(px, py) {
    let dx = launchPos.x - px;
    let dy = launchPos.y - py;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) return { vx: 0, vy: 0, power: 0 };
    const clamped = Math.min(dist, maxPull);
    const ratio = clamped / maxPull;
    // Slight non-linear curve gives finer control on short & long shots
    const speed = maxSpeed * (0.18 + 0.82 * Math.pow(ratio, 0.92));
    return {
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      power: ratio
    };
  }

  function fireShot(vx, vy) {
    if (Math.hypot(vx, vy) < 60) {
      resetToLaunch();
      return;
    }
    hasInteracted = true;
    shotWorth = worthAt(launchPos.x);
    shotScored = false;
    touchedRimOrBoard = false;
    settleTimer = 0;
    trail = [{ x: launchPos.x, y: launchPos.y }];

    if (motion.matches) {
      // Simulate trajectory instantaneously for reduced-motion accessibility
      simulateInstantShot(vx, vy);
      render();
      return;
    }

    ball = {
      x: launchPos.x,
      y: launchPos.y,
      vx,
      vy,
      angle: -0.3,
      spin: vx >= 0 ? -7.5 : 7.5
    };
    state = 'flying';
    prevTime = 0;
    schedule();
  }

  function simulateInstantShot(vx, vy) {
    let sim = { x: launchPos.x, y: launchPos.y, vx, vy, angle: -0.3, spin: -6 };
    const dt = 1 / 360;
    trail = [];
    popups = [];
    for (let step = 0; step < 900; step++) {
      if (step % 12 === 0) trail.push({ x: sim.x, y: sim.y });
      const res = stepBallPhysics(sim, dt);
      if (res.scored) {
        score += shotWorth;
        streak++;
        const swish = !touchedRimOrBoard;
        const label = swish ? `+${shotWorth} · limpia` : `+${shotWorth}`;
        popups = [{ x: (rimLeft + rimRight) / 2, y: rimY - 16, text: label, life: 1 }];
        updateScoreUI(label);
        ball = { ...sim };
        state = 'ready';
        return;
      }
      if (sim.y >= floorY - R && Math.abs(sim.vy) < 40 && step > 90) break;
    }
    streak = 0;
    updateScoreUI('');
    ball = { x: launchPos.x, y: launchPos.y, vx: 0, vy: 0, angle: -0.3, spin: 0 };
    state = 'ready';
  }

  function collideCirclePoint(b, px, py, pr, restitution = 0.66) {
    const dx = b.x - px;
    const dy = b.y - py;
    const minDist = R + pr;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist || distSq < 0.0001) return false;

    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    b.x = px + nx * minDist;
    b.y = py + ny * minDist;

    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= (1 + restitution) * vn * nx;
      b.vy -= (1 + restitution) * vn * ny;
      // Add slight realistic English spin transfer
      const tx = -ny, ty = nx;
      const vt = b.vx * tx + b.vy * ty;
      b.spin = clamp(vt * 0.045, -14, 14);
    }
    return true;
  }

  function stepBallPhysics(b, dt) {
    const prevY = b.y;
    b.vy += gravity * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.angle += b.spin * dt;

    // Backboard front face & edges
    if (b.y + R > backboardTop && b.y - R < backboardBottom) {
      if (b.x + R > backboardX && b.x < backboardX + 6) {
        b.x = backboardX - R;
        if (b.vx > 0) b.vx = -b.vx * 0.64;
        b.vy *= 0.92;
        b.spin = clamp(-b.vy * 0.03, -12, 12);
        touchedRimOrBoard = true;
      }
    }
    // Backboard top corner
    if (collideCirclePoint(b, backboardX + 2, backboardTop, 2.5, 0.58)) {
      touchedRimOrBoard = true;
    }

    // Rim front & back lips
    for (const post of rimPosts) {
      if (collideCirclePoint(b, post.x, post.y, post.r, 0.62)) {
        touchedRimOrBoard = true;
      }
    }

    // Support pole behind backboard
    if (b.x + R > backboardX + 12 && b.y > backboardTop + 26) {
      b.x = backboardX + 12 - R;
      if (b.vx > 0) b.vx = -b.vx * 0.5;
    }

    // Floor bounce
    if (b.y + R > floorY) {
      b.y = floorY - R;
      if (Math.abs(b.vy) > 38) {
        b.vy = -b.vy * 0.58;
        b.vx *= 0.84;
        b.spin = b.vx * 0.06;
      } else {
        b.vy = 0;
        b.vx *= 0.91;
        b.spin = b.vx * 0.05;
      }
    }

    // Left / right bounds
    if (b.x - R < 10) {
      b.x = 10 + R;
      if (b.vx < 0) b.vx = -b.vx * 0.55;
    } else if (b.x + R > W - 10) {
      b.x = W - 10 - R;
      if (b.vx > 0) b.vx = -b.vx * 0.55;
    }

    // Score detection: ball center passes downward cleanly through the rim opening
    let scored = false;
    if (!shotScored && prevY <= rimY && b.y > rimY && b.vy > 0 && b.x > rimLeft + 1.5 && b.x < rimRight - 1.5) {
      shotScored = true;
      scored = true;
      netVel += clamp(b.vx * 0.045, -14, 14) + (b.vx >= 0 ? 4 : -4);
      // Slight net drag slows ball realistically as it passes through mesh
      b.vx *= 0.55;
      b.vy *= 0.72;
    }

    return { scored };
  }

  function tick(now) {
    rafId = 0;
    const elapsed = prevTime ? Math.min(0.034, (now - prevTime) / 1000) : 1 / 60;
    prevTime = now;

    // Net spring oscillation
    netVel += -netSwing * 68 * elapsed;
    netVel *= Math.pow(0.84, elapsed * 60);
    netSwing += netVel * elapsed;
    if (Math.abs(netSwing) < 0.05 && Math.abs(netVel) < 0.05) {
      netSwing = 0;
      netVel = 0;
    }

    // Floating score popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y -= 26 * elapsed;
      p.life -= elapsed * 1.15;
      if (p.life <= 0) popups.splice(i, 1);
    }

    if (state === 'flying') {
      const substeps = 6;
      const subDt = elapsed / substeps;
      for (let s = 0; s < substeps; s++) {
        const { scored } = stepBallPhysics(ball, subDt);
        if (scored) {
          score += shotWorth;
          streak++;
          const swish = !touchedRimOrBoard;
          const label = swish ? `+${shotWorth} · limpia` : `+${shotWorth}`;
          popups.push({ x: (rimLeft + rimRight) / 2, y: rimY - 16, text: label, life: 1 });
          updateScoreUI(label);
        }
      }

      const last = trail[trail.length - 1];
      if (!last || Math.hypot(ball.x - last.x, ball.y - last.y) > 9) {
        trail.push({ x: ball.x, y: ball.y });
        if (trail.length > 34) trail.shift();
      }

      const slow = ball.y >= floorY - R - 1 && Math.abs(ball.vy) < 25 && Math.abs(ball.vx) < 35;
      const outLow = shotScored && ball.y >= floorY - R - 1;
      if (slow || outLow) {
        settleTimer += elapsed;
      }
      if (settleTimer > (shotScored ? 0.55 : 0.72)) {
        if (!shotScored) {
          streak = 0;
          updateScoreUI('');
        }
        resetToLaunch();
      }
    }

    render();

    if (state === 'flying' || popups.length || Math.abs(netSwing) > 0.05) {
      schedule();
    }
  }

  function schedule() {
    if (!rafId && !motion.matches) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function drawBasketball(x, y, radius, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Subtle ground/air depth shadow
    ctx.fillStyle = '#c92228';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();

    // Seams
    ctx.strokeStyle = '#151413';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 0.5, 0, TAU);
    ctx.moveTo(-radius + 0.5, 0);
    ctx.lineTo(radius - 0.5, 0);
    ctx.moveTo(0, -radius + 0.5);
    ctx.lineTo(0, radius - 0.5);
    ctx.moveTo(-radius * 0.65, -radius * 0.75);
    ctx.quadraticCurveTo(-radius * 0.18, 0, -radius * 0.65, radius * 0.75);
    ctx.moveTo(radius * 0.65, -radius * 0.75);
    ctx.quadraticCurveTo(radius * 0.18, 0, radius * 0.65, radius * 0.75);
    ctx.stroke();

    // Crisp highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.68, -2.55, -1.75);
    ctx.stroke();
    ctx.restore();
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Obsidian night-court studio backdrop
    ctx.fillStyle = '#0b0d12';
    ctx.fillRect(0, 0, W, H);

    // Subtle architectural vertical grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 48; x < W; x += 48) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, floorY);
    }
    ctx.stroke();

    // Smoked walnut dark court floor strip
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, floorY, W, H - floorY);

    // Subtle hardwood plank grain lines
    ctx.strokeStyle = 'rgba(255, 224, 190, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = floorY + 9; y < H; y += 9) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    for (let x = 28; x < W; x += 56) {
      ctx.moveTo(x, floorY);
      ctx.lineTo(x, floorY + 9);
      ctx.moveTo(x + 28, floorY + 9);
      ctx.lineTo(x + 28, floorY + 18);
      ctx.moveTo(x + 12, floorY + 18);
      ctx.lineTo(x + 12, floorY + 27);
    }
    ctx.stroke();

    // Paint zone highlight on floor
    ctx.fillStyle = 'rgba(229, 72, 77, 0.16)';
    ctx.fillRect(freeThrowX, floorY, W - freeThrowX, H - floorY);

    // Floor baseline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(W, floorY);
    ctx.stroke();

    // Free-throw & 3-point floor markers
    ctx.strokeStyle = '#ff5c61';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(threePtX, floorY);
    ctx.lineTo(threePtX, H);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 92, 97, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(freeThrowX, floorY);
    ctx.lineTo(freeThrowX, H);
    ctx.stroke();

    // Subtle floor zone labels (3P / 2P)
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#ff7b80';
    ctx.textAlign = 'right';
    ctx.fillText('3P', threePtX - 7, floorY + 19);
    ctx.fillStyle = '#8b93a3';
    ctx.textAlign = 'left';
    ctx.fillText('2P', threePtX + 7, floorY + 19);

    // Support pole & arm
    ctx.strokeStyle = '#474d5c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(backboardX + 16, floorY);
    ctx.lineTo(backboardX + 16, 102);
    ctx.lineTo(backboardX + 2, 102);
    ctx.stroke();

    // Backboard
    ctx.fillStyle = '#1b1f29';
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(backboardX, backboardTop, 6, backboardBottom - backboardTop, 2);
    ctx.fill();
    ctx.stroke();

    // Red square accent on backboard
    ctx.fillStyle = '#ff5c61';
    ctx.fillRect(backboardX, rimY - 22, 2.5, 22);

    // Back rim bracket
    ctx.fillStyle = '#ff5c61';
    ctx.fillRect(rimRight, rimY - 2, backboardX - rimRight, 4);

    // Dynamic mesh net (drawn behind ball if needed, or clean woven lines)
    const netTopL = rimLeft + 2;
    const netTopR = rimRight - 2;
    const netBotY = rimY + 34;
    const netBotL = rimLeft + 9 + netSwing;
    const netBotR = rimRight - 9 + netSwing;

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.56)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    // Outer net profile
    ctx.moveTo(netTopL, rimY + 1);
    ctx.quadraticCurveTo(netTopL + 4 + netSwing * 0.4, rimY + 18, netBotL, netBotY);
    ctx.moveTo(netTopR, rimY + 1);
    ctx.quadraticCurveTo(netTopR - 4 + netSwing * 0.4, rimY + 18, netBotR, netBotY);
    // Cross-hatch strands
    for (let i = 1; i <= 3; i++) {
      const f = i / 4;
      const tx = netTopL + (netTopR - netTopL) * f;
      const bx = netBotL + (netBotR - netBotL) * f;
      ctx.moveTo(tx, rimY + 1);
      ctx.lineTo(bx + (i < 2 ? 4 : -4), netBotY);
      ctx.moveTo(tx, rimY + 1);
      ctx.lineTo(bx + (i > 2 ? -4 : 4), netBotY);
    }
    ctx.stroke();

    // Launch floor shadow under launchPos
    const floorShadowX = state === 'flying' ? ball.x : launchPos.x;
    const heightAboveFloor = Math.max(0, floorY - (state === 'flying' ? ball.y : launchPos.y) - R);
    const shadowScale = clamp(1 - heightAboveFloor / 260, 0.25, 1);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(floorShadowX, floorY, R * 0.95 * shadowScale, 2.8 * shadowScale, 0, 0, TAU);
    ctx.fill();

    // Launch spot vertical guide tick when ready/aiming
    if (state !== 'flying') {
      ctx.strokeStyle = 'rgba(255, 92, 97, 0.28)';
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(launchPos.x, launchPos.y + R + 3);
      ctx.lineTo(launchPos.x, floorY - 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle invitation ring around ball before first shot
      if (!hasInteracted && state === 'ready') {
        ctx.strokeStyle = 'rgba(255, 92, 97, 0.48)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(launchPos.x, launchPos.y, R + 7, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Slingshot pull band + Angry Birds fading trajectory preview
    if (state === 'aiming' && aimVec.power > 0.05) {
      // Pull-back tension line
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.42)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(launchPos.x, launchPos.y);
      ctx.lineTo(aimVec.pullX, aimVec.pullY);
      ctx.stroke();

      ctx.fillStyle = '#ff5c61';
      ctx.beginPath();
      ctx.arc(aimVec.pullX, aimVec.pullY, 3.5, 0, TAU);
      ctx.fill();

      // Short fading predictive arc (farther shots must judge the rest of the curve!)
      const dots = 11;
      for (let i = 1; i <= dots; i++) {
        const t = i * 0.04;
        const px = launchPos.x + aimVec.vx * t;
        const py = launchPos.y + aimVec.vy * t + 0.5 * gravity * t * t;
        if (py > floorY - 4 || px > backboardX - 2) break;
        const fade = 1 - i / (dots + 1.5);
        ctx.fillStyle = `rgba(255, 107, 111, ${(fade * 0.9).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + fade * 1.9, 0, TAU);
        ctx.fill();
      }
    }

    // Flight trail
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const f = i / trail.length;
        ctx.fillStyle = `rgba(255, 107, 111, ${(f * 0.42).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(trail[i].x, trail[i].y, 1.2 + f * 1.6, 0, TAU);
        ctx.fill();
      }
    }

    // Basketball
    const drawX = state === 'aiming' ? launchPos.x - (launchPos.x - aimVec.pullX) * 0.16 : ball.x;
    const drawY = state === 'aiming' ? launchPos.y - (launchPos.y - aimVec.pullY) * 0.16 : ball.y;
    drawBasketball(drawX, drawY, R, ball.angle);

    // Front rim bar drawn OVER ball so ball visually drops cleanly inside the hoop
    ctx.strokeStyle = '#ff5459';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rimLeft, rimY);
    ctx.lineTo(rimRight, rimY);
    ctx.stroke();

    // Floating score popups (+2 / +3)
    for (const p of popups) {
      ctx.font = '700 13px "Space Grotesk", sans-serif';
      ctx.fillStyle = `rgba(255, 115, 120, ${clamp(p.life, 0, 1).toFixed(2)})`;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    }
  }

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    const pt = toLogical(event);
    const distToBall = Math.hypot(pt.x - ball.x, pt.y - ball.y);
    startedNearBall = distToBall <= 44;

    if (startedNearBall) {
      if (state === 'flying') {
        cancelAnimationFrame(rafId);
        rafId = 0;
        resetToLaunch();
      }
      activePointerId = event.pointerId;
      pointerDownPt = pt;
      try {
        canvas.setPointerCapture?.(event.pointerId);
      } catch {}
      state = 'aiming';
      aimVec = { vx: 0, vy: 0, pullX: launchPos.x, pullY: launchPos.y, power: 0 };
      render();
    } else if (pt.x < rimLeft - 20 && pt.y < floorY + 26) {
      // Allow repositioning anywhere on the court AND immediately dragging back to shoot!
      if (state === 'flying') {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      activePointerId = event.pointerId;
      pointerDownPt = pt;
      try {
        canvas.setPointerCapture?.(event.pointerId);
      } catch {}
      resetToLaunch({ x: pt.x, y: clamp(pt.y, 134, floorY - R - 18) });
      state = 'aiming';
      aimVec = { vx: 0, vy: 0, pullX: launchPos.x, pullY: launchPos.y, power: 0 };
      render();
    }
  });

  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== activePointerId || state !== 'aiming') return;
    const pt = toLogical(event);
    const vel = launchVelocityFromPull(pt.x, pt.y);
    const dx = pt.x - launchPos.x;
    const dy = pt.y - launchPos.y;
    const dist = Math.hypot(dx, dy);
    const pullDist = Math.min(dist, maxPull);
    aimVec = {
      ...vel,
      pullX: dist > 0.1 ? launchPos.x + (dx / dist) * pullDist : launchPos.x,
      pullY: dist > 0.1 ? launchPos.y + (dy / dist) * pullDist : launchPos.y
    };
    render();
  });

  function safeReleaseCapture(pointerId) {
    try {
      if (canvas.hasPointerCapture?.(pointerId)) {
        canvas.releasePointerCapture(pointerId);
      }
    } catch {}
  }

  function releasePointer(event) {
    if (event.pointerId !== activePointerId) return;
    safeReleaseCapture(event.pointerId);
    activePointerId = null;
    if (state !== 'aiming') return;
    const pt = toLogical(event);
    const moved = pointerDownPt ? Math.hypot(pt.x - pointerDownPt.x, pt.y - pointerDownPt.y) : 0;
    pointerDownPt = null;

    if (moved < 10) {
      // Pure tap on the court simply placed the ball there ready to pull & shoot
      state = 'ready';
      render();
      return;
    }

    fireShot(aimVec.vx, aimVec.vy);
  }

  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', event => {
    if (event.pointerId !== activePointerId) return;
    safeReleaseCapture(event.pointerId);
    activePointerId = null;
    pointerDownPt = null;
    state = 'ready';
    render();
  });

  // Keyboard support: arrows move position & adjust angle/power, Enter/Space launches!
  canvas.addEventListener('keydown', event => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    if (event.key === 'ArrowLeft') {
      resetToLaunch({ x: launchPos.x - 24, y: launchPos.y });
    } else if (event.key === 'ArrowRight') {
      resetToLaunch({ x: launchPos.x + 24, y: launchPos.y });
    } else if (event.key === 'ArrowUp') {
      kbAngleDeg = clamp(kbAngleDeg + 3, 28, 72);
      kbPower = clamp(kbPower + 0.04, 0.35, 1);
    } else if (event.key === 'ArrowDown') {
      kbAngleDeg = clamp(kbAngleDeg - 3, 28, 72);
      kbPower = clamp(kbPower - 0.04, 0.35, 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      const rad = (kbAngleDeg * Math.PI) / 180;
      const speed = maxSpeed * (0.22 + 0.78 * kbPower);
      fireShot(Math.cos(rad) * speed, -Math.sin(rad) * speed);
      return;
    }

    // Preview keyboard aim briefly on adjustment
    const rad = (kbAngleDeg * Math.PI) / 180;
    const speed = maxSpeed * (0.22 + 0.78 * kbPower);
    const pullDist = maxPull * kbPower;
    state = 'aiming';
    aimVec = {
      vx: Math.cos(rad) * speed,
      vy: -Math.sin(rad) * speed,
      pullX: launchPos.x - Math.cos(rad) * pullDist,
      pullY: launchPos.y + Math.sin(rad) * pullDist,
      power: kbPower
    };
    render();
  });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    render();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  updateScoreUI('');
}
