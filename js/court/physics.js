// Física de Tiros al aro: unidades lógicas 480 × 280; paso fijo.
export const STEP=0.005555555555555556, RIM=397, HALF=20, BOARD=425, FLOOR=246, RADIUS=9;
const GRAVITY=620;
export const positions=[122,216,73,182,97,227,47,194];
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function stageFor(mode,index){return {x:positions[index%positions.length],wind:0,travel:mode==='extreme'?25:0,cleanOnly:mode==='extreme'};}

export function hoop(stage,t){return 116+stage.travel*Math.sin(t*2.4);}

export function swipe(dx,dy){const length=Math.hypot(dx,dy);if(length<18||dx<=0||dy<=0)return null;const angle=Math.atan2(dy,dx)*180/Math.PI;if(angle<25||angle>78)return null;return {power:clamp((length*3.8-240)/3.5,0,100),angle};}

export function launch(stage,power,angle){const rad=angle*Math.PI/180,speed=240+3.5*power;return {x:stage.x+16,y:164,vx:speed*Math.cos(rad),vy:-speed*Math.sin(rad),wind:stage.wind,time:0,board:false,rim:false,long:false,scored:false,over:false,cleanOnly:stage.cleanOnly};}

export function project(ball,t){return {x:ball.x+ball.vx*t+ball.wind*t*t/2,y:ball.y+ball.vy*t+GRAVITY*t*t/2};}

export function step(ball,previousY,rimY){if(ball.over)return;const oldX=ball.x,oldY=ball.y;ball.time+=STEP;const next=project(ball,STEP);ball.x=next.x;ball.y=next.y;ball.vx+=ball.wind*STEP;ball.vy+=GRAVITY*STEP;let event;const dy=(rimY-previousY)/STEP;if(!ball.scored){if(collide(ball,BOARD,clamp(ball.y,rimY-55,rimY+11),RADIUS+1,dy,.55)){ball.board=true;event='board';}for(const x of [RIM-HALF,RIM+HALF])if(collide(ball,x,rimY,RADIUS+1.6,dy,.45)){ball.rim=true;event='rim';}if(ball.x>=RIM&&ball.y<rimY)ball.long=true;const before=oldY-previousY,after=ball.y-rimY;if(before<0&&after>=0&&ball.vy>Math.max(0,dy)){const crossing=oldX+(ball.x-oldX)*(-before/(after-before));if(Math.abs(crossing-RIM)<HALF-RADIUS&&(!ball.cleanOnly||(!ball.board&&!ball.rim))){ball.scored=true;event='score';}}}if(ball.scored&&ball.y<rimY+40){ball.vx=ball.vx*Math.exp(-STEP*22)+(RIM-ball.x)*2;ball.vy*=Math.exp(-STEP*1.8);}if(ball.y>=FLOOR-RADIUS||ball.x< -12||ball.x>492||ball.time>3){ball.over=true;if(!ball.scored)event='miss';}return event;}

function collide(ball,x,y,size,dy,restitution){const dx=ball.x-x,gap=ball.y-y,distance=Math.hypot(dx,gap);if(distance>=size)return false;const nx=distance?dx/distance:-1,ny=distance?gap/distance:0,approach=ball.vx*nx+(ball.vy-dy)*ny;ball.x=x+nx*size;ball.y=y+ny*size;if(approach<0){const impulse=(1+restitution)*approach;ball.vx-=nx*impulse;ball.vy-=ny*impulse;}return true;}

// Tras acertar, selecciona otra distancia en la que ese mismo gesto no sea
// una solución fácil. No se modifica la trayectoria del próximo lanzamiento.
export function nextStage(mode,current,aim){
  const start=positions.indexOf(current.x);
  let best,lowest=Infinity;
  for(let offset=1;offset<positions.length;offset++){
    const candidate=stageFor(mode,(start+offset)%positions.length);
    let repeats=0;
    const phases=mode==='extreme'?16:1;
    for(let k=0;k<phases;k++){
      const phase=k*2*Math.PI/(2.4*phases);
      const ball=launch(candidate,aim.power,aim.angle);
      while(!ball.over){const t=phase+ball.time;step(ball,hoop(candidate,t),hoop(candidate,t+STEP));}
      if(ball.scored)repeats++;
    }
    if(repeats<lowest){lowest=repeats;best=candidate;}
    if(!repeats)return candidate;
  }
  return best;
}
