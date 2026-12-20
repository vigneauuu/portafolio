// Node.js 22+. The same trajectory and collision functions run in the browser.
import assert from 'node:assert/strict';
import { heldBall, launch, project, preview, stageFor, step, swipe, STEP } from '../js/court/physics.js';

function play(stage, aim, start=0) {
  const ball=launch(stage,aim);
  let baskets=0;
  while (!ball.over) {
    const event=step(ball,stage,start+ball.time+STEP);
    if (event==='score') baskets++;
    assert.ok(ball.time<3.1);
  }
  assert.equal(baskets,ball.scored ? 1 : 0);
  return ball;
}

// No shot on a tap, a backward gesture, or a return to the starting point.
for (const vector of [[0,0],[4,8],[20,-50],[-60,60]]) assert.equal(swipe(...vector),null);
const free=stageFor('free',0), hard=stageFor('extreme',0), aim=swipe(76,98);
assert.deepEqual(heldBall(free),{x:142,y:201});
for (const mode of ['free','time','extreme']) {
  for (let i=0;i<8;i++) {
    const stage=stageFor(mode,i);
    const {x,y}=heldBall(stage);
    // Keep a 60px thumb target inside a narrow 290px court.
    assert.ok(Math.min(x,480-x,y,280-y)*290/480>=30);
    const b=launch(stage,aim);
    assert.deepEqual(heldBall(stage,true),{x:b.x,y:b.y});
  }
}
assert.deepEqual(preview(free,null),[]);
assert.equal(preview(free,aim).length,5);
assert.equal(preview(hard,aim).length,2);
assert.ok(preview(free,aim).at(-1).x<free.x+90);
assert.ok(play(free,aim).scored);
assert.ok(!play(stageFor('free',1),aim).scored);
assert.ok(play(stageFor('free',1),swipe(57,73)).scored);
assert.ok(play(stageFor('free',2),swipe(86,110)).scored);
const bank=play(free,{angle:50,speed:460});
assert.ok(bank.board && bank.scored);
for (const [speed,part] of [[525,'rim'],[540,'board']]) {
  const shot=play(hard,{angle:50,speed});
  assert.ok(shot.passed && shot[part] && !shot.scored);
}
assert.ok(play(hard,{angle:50,speed:520}).scored);

// Each far position is reachable at different release phases of the moving rim.
for (let i=0;i<6;i++) {
  const stage=stageFor('extreme',i);
  for (const phase of [0,.65,1.3,1.95]) {
    let found=false;
    // Whole CSS pixels in the 354px wide play area of a phone.
    for(let dx=30; dx<=102 && !found; dx++) {
      for(let dy=60; dy<=140; dy++) {
        if (play(stage,swipe(dx*480/354,dy*480/354),phase).scored) {
          found=true;
          break;
        }
      }
    }
    assert.ok(found,'No hay tiro limpio en la posición '+i+' para la fase '+phase);
  }
  const ball=launch(stage,aim);
  const guide=project(ball,.25);
  for (let j=1; j<=45; j++) step(ball,stage,j*STEP);
  assert.ok(Math.hypot(guide.x-ball.x,guide.y-ball.y)<1e-6);
}
console.log('OK · gesto, guía parcial, cambio de posición, viento y tiros limpios');
