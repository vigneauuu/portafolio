// World units are pixels on a 480 × 280 court. The same acceleration drives the
// dotted flight path and the ball. A small fixed step keeps the rim solid at 30 Hz too.
export const STEP = 1 / 180;
export const RIM = 397, HALF = 22, BOARD = 425, FLOOR = 246, RADIUS = 9;
const GRAVITY = 620;
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const stops = [
  { name:'Estación Central', x:220, wind:0, travel:0 },
  { name:'Universidad de Chile', x:145, wind:0, travel:0 },
  { name:'Baquedano', x:103, wind:66, travel:0 },
  { name:'Tobalaba', x:187, wind:0, travel:16 },
  { name:'Los Dominicos', x:76, wind:-48, travel:14 }
];

export const hoop = (stage, t) => 116 + stage.travel * Math.sin(t * 2.4);

export function launch(stage, power, angle) {
  const rad = angle * Math.PI / 180;
  const speed = 240 + 3.5 * power;
  return {
    x:stage.x + 16, y:164, vx:speed * Math.cos(rad), vy:-speed * Math.sin(rad),
    wind:stage.wind, time:0, board:false, rim:false, long:false, scored:false, over:false
  };
}

export function project(ball, t) {
  return {
    x:ball.x + ball.vx * t + ball.wind * t * t / 2,
    y:ball.y + ball.vy * t + GRAVITY * t * t / 2
  };
}

// Reflect the relative velocity, including the motion of the basket.
function collide(ball, x, y, size, dy, restitution) {
  const dx = ball.x - x, gap = ball.y - y;
  const distance = Math.hypot(dx, gap);
  if (distance >= size || !distance) return false;
  const nx = dx / distance, ny = gap / distance;
  const approach = ball.vx * nx + (ball.vy - dy) * ny;
  ball.x = x + nx * size;
  ball.y = y + ny * size;
  if (approach >= 0) return false;
  const impulse = (1 + restitution) * approach;
  ball.vx -= nx * impulse;
  ball.vy -= ny * impulse;
  return true;
}

export function step(ball, previousY, rimY) {
  const oldY = ball.y;
  ball.time += STEP;
  const next = project(ball, STEP);
  ball.x = next.x;
  ball.y = next.y;
  ball.vx += ball.wind * STEP;
  ball.vy += GRAVITY * STEP;
  let event;
  const dy = (rimY - previousY) / STEP;
  if (!ball.scored) {
    if (collide(ball, BOARD, clamp(ball.y, rimY - 55, rimY + 11), RADIUS + 1, dy, .68)) {
      ball.board = true;
      event = 'board';
    }
    for (const x of [RIM - HALF, RIM + HALF]) {
      if (collide(ball, x, rimY, RADIUS + 1.6, dy, .55)) {
        ball.rim = true;
        event = 'rim';
      }
    }
    // Distance on the floor says little about a low shot. Check clearance
    // over the hoop instead, before giving a suggestion for the next throw.
    if (ball.x >= RIM && ball.y < rimY) ball.long = true;
    // Only a downward crossing within the hoop can score, once per shot.
    if (oldY < previousY && ball.y >= rimY && ball.vy > 0 && Math.abs(ball.x - RIM) < HALF - RADIUS) {
      ball.scored = true;
      event = 'score';
    }
  }
  if (ball.scored && ball.y < rimY + 40) {
    // The net takes up the horizontal momentum.
    ball.vx = ball.vx * Math.exp(-STEP * 22) + (RIM - ball.x) * 2;
    ball.vy *= Math.exp(-STEP * 1.8);
  }
  if (ball.y >= FLOOR - RADIUS || ball.x < -12 || ball.x > 492 || ball.time > 3) {
    ball.over = true;
    if (!ball.scored) event = 'miss';
  }
  return event;
}
