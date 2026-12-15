// Ejecutar con Node.js 22 o posterior. La simulación usa los mismos pasos del navegador.
import assert from 'node:assert/strict';
import { launch, hoop, step, stops, STEP, RIM, project } from '../js/court/physics.js';

function play(stage, power, angle=52, start=0) {
  const ball=launch(stage,power,angle);
  let baskets=0;
  while (!ball.over) {
    const t=ball.time+start;
    const event=step(ball,hoop(stage,t),hoop(stage,t+STEP));
    if (event==='score') baskets++;
    assert.ok(ball.time<3.1);
  }
  assert.equal(baskets,ball.scored ? 1 : 0);
  return ball;
}

const first={...stops[0],x:110};
const swish=play(first,60);
assert.ok(swish.scored && !swish.board && !swish.rim);
assert.ok(play(first,69).board && play(first,69).scored);
assert.ok(play(first,62).rim);
assert.ok(!play(stops[0],5).long && !play(stops[0],5).scored);
assert.ok(play(first,100).long && !play(first,100).scored);
assert.equal(stops.length,5);
for (const [i,stage] of stops.entries()) {
  // Several phases of the moving hoop, including wind on the last station.
  for (const phase of [0,.65,1.3,1.95]) {
    assert.ok(play(stage,[37,53,56,55,73][i],52,phase).scored, stage.name);
  }
  const ball=launch(stage,55,52);
  const guide=project(ball,.25);
  for (let j=0; j<45; j++) step(ball,116,116);
  assert.ok(Math.hypot(guide.x-ball.x,guide.y-ball.y)<1e-6);
}
const below={...launch(first,60,52),x:RIM,y:117,vx:0,vy:-250};
assert.notEqual(step(below,116,116),'score');
console.log('OK · canastas, rebotes, guía, viento y estaciones de la Línea 1');
