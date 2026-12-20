// Logical pixels in a 480 × 280 court. Animation and input are independent
// of the refresh rate, canvas size and device pixel ratio.
export const STEP = 1 / 180, FLOOR = 246, RADIUS = 9;
const GRAVITY = 620;
export const clamp = (n,min,max) => Math.min(max,Math.max(min,n));

const spots = [122,216,73,182,97,227,47,194];
const far = [53,81,34,70,41,87];
const winds = [-58,84,-88,60,96,-72];
export function stageFor(mode, made) {
  if (mode==='extreme') return {
    x:far[made%far.length], wind:winds[made%winds.length], half:17,
    travel:25, sway:17, rate:3.2 + (made%4)*.33, cleanOnly:true
  };
  const timed = mode==='time';
  return {
    x:spots[made%spots.length], wind:0, half:20, travel:timed ? 16 : 0,
    sway:0, rate:2.1 + (made%4)*.37, cleanOnly:false
  };
}

export function hoop(stage, t) {
  const phase=t*stage.rate;
  return {x:397+stage.sway*Math.sin(phase*.7),y:116+stage.travel*Math.sin(phase)};
}

// A forward stroke, measured from its own origin. Never carry over a previous
// vector. Returning to the starting point before release cancels the shot.
export function swipe(dx,up) {
  const length=Math.hypot(dx,up);
  if (dx<4 || up<5 || length<15) return null;
  return {
    speed:Math.min(600,175+2.15*length),
    angle:clamp(Math.atan2(up,dx)*180/Math.PI,18,78)
  };
}
// The sprite and the touch target share these coordinates, even after a basket.
export function heldBall(stage, aiming=false) {
  return aiming ? {x:stage.x+16,y:164} : {x:stage.x+20,y:FLOOR-45};
}
export function launch(stage, aim) {
  const rad=aim.angle*Math.PI/180;
  return {
    ...heldBall(stage,true),vx:aim.speed*Math.cos(rad),vy:-aim.speed*Math.sin(rad),
    wind:stage.wind,time:0,board:false,rim:false,long:false,passed:false,scored:false,over:false
  };
}
export function project(ball,t) {
  return {
    x:ball.x+ball.vx*t+ball.wind*t*t/2,
    y:ball.y+ball.vy*t+GRAVITY*t*t/2
  };
}

// Short visual cue only while the player is aiming. Its length encodes speed.
export function preview(stage,aim) {
  if (!aim) return [];
  const b=launch(stage,aim);
  const count=stage.cleanOnly ? 2 : stage.travel ? 4 : 5;
  const interval=Math.min(.039, (397-b.x)*.31/(count*b.vx));
  return Array.from({length:count},(_,i)=>project(b,interval*(i+1)));
}

// Reflect velocity relative to the moving backboard or rim.
function collide(ball,x,y,size,vx,vy,restitution) {
  const dx=ball.x-x, dy=ball.y-y;
  const distance=Math.hypot(dx,dy);
  if (distance>=size || !distance) return false;
  const nx=dx/distance, ny=dy/distance;
  const approach=(ball.vx-vx)*nx+(ball.vy-vy)*ny;
  ball.x=x+nx*size;
  ball.y=y+ny*size;
  if (approach>=0) return false;
  const impulse=(1+restitution)*approach;
  ball.vx-=nx*impulse;
  ball.vy-=ny*impulse;
  return true;
}

export function step(ball,stage,t) {
  const prior=hoop(stage,t-STEP), rim=hoop(stage,t);
  const vx=(rim.x-prior.x)/STEP, vy=(rim.y-prior.y)/STEP;
  const oldY=ball.y;
  ball.time+=STEP;
  const next=project(ball,STEP);
  ball.x=next.x;
  ball.y=next.y;
  ball.vx+=ball.wind*STEP;
  ball.vy+=GRAVITY*STEP;
  let event;
  if (!ball.passed) {
    const board=rim.x+stage.half+6;
    if (collide(ball,board,clamp(ball.y,rim.y-55,rim.y+11),RADIUS+1,vx,vy,.79)) {
      ball.board=true;
      event='board';
    }
    for (const x of [rim.x-stage.half,rim.x+stage.half]) {
      if (collide(ball,x,rim.y,RADIUS+1.6,vx,vy,.55)) {
        ball.rim=true;
        event='rim';
      }
    }
    if (ball.x>=rim.x && ball.y<rim.y) ball.long=true;
    if (oldY<prior.y && ball.y>=rim.y && ball.vy>0 && Math.abs(ball.x-rim.x)<stage.half-RADIUS) {
      // A banked shot still animates the net in extreme mode, but costs a life.
      ball.passed=true;
      ball.scored=!stage.cleanOnly || (!ball.board && !ball.rim);
      if (ball.scored) event='score';
    }
  }
  if (ball.passed && ball.y<rim.y+40) {
    ball.vx=vx+(ball.vx-vx)*Math.exp(-STEP*22)+(rim.x-ball.x)*2;
    ball.vy*=Math.exp(-STEP*1.8);
  }
  if (ball.y>=FLOOR-RADIUS || ball.x< -12 || ball.x>492 || ball.time>3) {
    ball.over=true;
    if (!ball.scored) event='miss';
  }
  return event;
}
