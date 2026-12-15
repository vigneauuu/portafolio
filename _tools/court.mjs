// Node.js 22+: node _tools/court.mjs
import assert from 'node:assert/strict';
import { launch, hoop, step, stageFor, nextStage, swipe, STEP, positions } from '../js/court/physics.js';

function play(stage,aim,phase=0){
  const b=launch(stage,aim.power,aim.angle);
  let scores=0;
  while(!b.over){
    const t=b.time+phase;
    if(step(b,hoop(stage,t),hoop(stage,t+STEP))==='score')scores++;
    assert.ok(b.time<3.1);
  }
  assert.equal(scores,Number(b.scored));
  return b;
}

assert.equal(swipe(0,0),null);
assert.equal(swipe(-40,80),null);
assert.equal(swipe(50,-40),null);
let trials=0,clean=0,rejected=0,minSolutions=Infinity;
for(const mode of ['free','time','extreme']){
  for(let i=0;i<positions.length;i++){
    for(const phase of [0,.65,1.3,1.95]){
      const stage=stageFor(mode,i);
      let solutions=0;
      for(let dx=35;dx<=130;dx+=2){
        for(let dy=40;dy<=140;dy+=2){
          const aim=swipe(dx,dy);
          if(!aim)continue;
          const b=play(stage,aim,phase);
          trials++;
          if(b.scored){
            solutions++;
            if(mode==='extreme'){
              assert.ok(!b.board&&!b.rim);
              clean++;
            }
          }
          if(mode==='extreme'&&(b.rim||b.board)&&!b.scored&&play({...stage,cleanOnly:false},aim,phase).scored)rejected++;
        }
      }
      assert.ok(solutions>0,mode+'/'+i+'/'+phase);
      minSolutions=Math.min(minSolutions,solutions);
    }
  }
}
assert.ok(rejected>0);
let changes=0;
for(let i=0;i<positions.length;i++){
  const current=stageFor('free',i);
  for(let dx=35;dx<=130;dx+=3){
    for(let dy=40;dy<=140;dy+=3){
      const aim=swipe(dx,dy);
      if(!aim||!play(current,aim).scored)continue;
      const next=nextStage('free',current,aim);
      assert.notEqual(next.x,current.x);
      assert.ok(!play(next,aim).scored,'No debe premiar repetir el mismo gesto');
      changes++;
    }
  }
}
assert.ok(changes>0);
console.log({trials,clean,rejected,minSolutions,changes});
console.log('OK · gestos, canastas limpias, rebotes rechazados y cambio de distancia');
