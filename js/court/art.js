import { BOARD, RIM, HALF, RADIUS, FLOOR, launch, project, hoop } from './physics.js?v=5857febb2e1b';

const W = 480, H = 280, ink = '#140f2a', cream = '#fff3cc';
const assets = ['santiago','noche','metro','piso','piso-noche','player'];
const images = {};
function surface(w = W, h = H) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}
function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function line(c, x, y, u, v, color, size = 1) {
  const n = Math.ceil(Math.max(Math.abs(u-x), Math.abs(v-y))) || 1;
  for (let i = 0; i <= n; i++) rect(c, x+(u-x)*i/n, y+(v-y)*i/n, size, size, color);
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,'#ffbc7300');
  rect(c,x-r,y-r,2*r,2*r,g);
}
function label(c, text, x, y, size, color = cream, align = 'center') {
  c.font = size + 'px Jersey, monospace';
  c.textAlign = align;
  c.fillStyle = ink;
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.lineJoin = 'round';
  c.strokeText(text,x,y);
  c.fillStyle = color;
  c.fillText(text,x,y);
}

// Layers that do not move are rasterized once per lighting condition.
function skyline(night) {
  const c = surface();
  c.drawImage(images[night ? 'noche' : 'santiago'],0,0,W,225);
  rect(c,0,166,W,23,'#18142e');
  rect(c,0,166,W,2,'#955373');
  rect(c,0,170,W,5,'#35274d');
  for (let x=0; x<W; x+=58) {
    rect(c,x,175,10,20,'#282344');
    rect(c,x+15,172,14,1,night ? '#9089ee' : '#ff906f');
    rect(c,x+12,172,2,1,cream);
  }
  return c.canvas;
}

function fence(night) {
  const c = surface();
  const shine = night ? '#978ce1' : '#ffb689';
  const rim = night ? '#504674' : '#9a5363';
  // Stadium mast and the power cable spanning the edge of the roof.
  for (let x=0; x<=130; x++) {
    const y = 57 - .0034*(x-30)**2 - .14*x;
    rect(c,x,y,1,2,ink);
    if (x >= 40 && x%14===0) {
      rect(c,x,y,1,5,ink);
      rect(c,x-1,y+4,3,3,shine);
      rect(c,x,y+4,2,2,cream);
      glow(c,x,y+5,6,'#ffb87b99');
    }
  }
  rect(c,23,56,6,135,ink);
  rect(c,27,56,1,111,rim);
  line(c,14,53,25,66,ink,2);
  line(c,38,53,26,66,ink,2);
  rect(c,7,36,38,21,ink);
  rect(c,8,37,36,1,shine);
  for (let u=0;u<5;u++) for (let v=0;v<2;v++) {
    const x=9+7*u,y=39+v*8;
    rect(c,x,y,6,7,rim);
    rect(c,x+1,y+1,5,5,shine);
    rect(c,x+2,y+1,4,4,'#fffacc');
  }
  glow(c,28,46,42,night ? '#999eff77' : '#ffb67477');
  for (let x=-30;x<W;x+=12) {
    line(c,x,174,x+26,200,'#17132da6');
    line(c,x,200,x+26,174,'#17132db3');
  }
  rect(c,0,171,W,3,ink);
  rect(c,0,171,W,1,rim);
  for (let x=5;x<W;x+=59) {
    rect(c,x,168,4,35,ink);
    rect(c,x+3,169,1,31,rim);
  }
  rect(c,0,198,W,18,ink);
  rect(c,0,199,W,1,rim);
  rect(c,0,201,W,12,'#302242');
  for (let x=-12;x<W;x+=44) {
    rect(c,x,201,2,13,ink);
    rect(c,x+2,201,1,11,'#56345a');
    for (let u=0;u<4;u++) line(c,x+9+u*7,208,x+13+u*7,204,rim,2);
  }
  c.drawImage(images[night ? 'piso-noche' : 'piso'],0,216);
  return c.canvas;
}

// Escenarios dibujados en píxeles lógicos, sin imágenes de terceros.
// Se rasterizan una sola vez, igual que la azotea original.
function scenery(scene) {
  const c=surface();
  let seed=scene*831+19;
  function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  function disc(x,y,r,color){
    for(let v=-r;v<=r;v++){const d=Math.floor(Math.sqrt(r*r-v*v));rect(c,x-d,y+v,d*2+1,1,color);}
  }
  function mountain(base, color, amplitude, phase){
    for(let x=0;x<W;x++){const top=base-amplitude*(.5+.5*Math.sin(x*.041+phase))-
      amplitude*.22*Math.sin(x*.12+phase*2);rect(c,x,top,1,base-top+1,color);}
  }
  function gradient(colors,bottom){
    for(let y=0;y<bottom;y+=2){
      const q=Math.min(colors.length-2,Math.floor(y/bottom*(colors.length-1)));
      const t=y/bottom*(colors.length-1)-q;
      const rgb=colors[q].map((v,i)=>Math.round(v+(colors[q+1][i]-v)*t));
      rect(c,0,y,W,2,'rgb('+rgb.join(',')+')');
    }
  }
  if(scene===1){
    gradient([[12,15,42],[34,41,85],[77,97,127]],190);
    for(let i=0;i<170;i++){const x=Math.floor(rand()*W),y=Math.floor(rand()*95);rect(c,x,y,i%11===0?2:1,1,i%5?'#819bc5':'#fff3cc');}
    glow(c,330,46,43,'#f3e7ad40');disc(330,46,15,'#f6e6b0');disc(326,42,3,'#dccba0');disc(336,51,2,'#e3d2aa');
    mountain(148,'#46577f',59,2);mountain(164,'#273950',38,5);
    rect(c,0,164,W,49,'#19354c');
    for(let i=0;i<260;i++){const y=165+rand()*43,x=rand()*W;rect(c,x,y,3+rand()*22,1,i%4?'#35586e':'#85a9bb');}
    rect(c,0,203,W,18,'#172c36');
    // Roble en silueta: tronco, ramas y grupos de hojas escalonadas.
    line(c,47,207,55,91,'#291e2d',12);line(c,53,150,23,105,'#382938',7);line(c,55,139,93,98,'#382938',6);
    for(let i=0;i<75;i++){const a=rand()*Math.PI*2,r=rand()*56,x=55+Math.cos(a)*r,y=91+Math.sin(a)*r*.52;disc(Math.round(x),Math.round(y),5+Math.floor(rand()*10),['#152e35','#1b3a41','#244b50','#31585a'][i%4]);}
  } else if(scene===2){
    gradient([[13,16,38],[38,48,82],[71,66,98]],210);
    // Cubierta, vigas, focos, graderías y público.
    for(let x=-60;x<W+60;x+=80){line(c,240,0,x,78,'#68718e',3);line(c,x,78,x+65,78,'#14182f',3);}
    for(let y=12;y<74;y+=21)rect(c,0,y,W,3,'#222a4b');
    for(let i=0;i<6;i++){const x=24+i*88;glow(c,x,39,39,'#a9d4ff69');rect(c,x-15,35,30,9,'#465d8c');for(let j=0;j<5;j++)rect(c,x-13+j*6,37,4,5,'#e7f7ff');}
    for(let row=0;row<7;row++){const y=86+row*17;rect(c,0,y,W,15,row%2?'#263352':'#303c64');for(let i=0;i<100;i++){const x=rand()*W;rect(c,x,y+rand()*5,3,3,['#a4bad8','#db9a6b','#6781bf','#d5c5a8','#4c4b7e'][i%5]);rect(c,x-1,y+6,5,5,'#1b2440');}rect(c,0,y+14,W,2,'#141b36');}
    rect(c,196,8,88,30,'#11182d');rect(c,198,10,84,26,'#24365c');label(c,'MV',240,30,20,'#ffe6a2');
  } else {
    gradient([[22,117,181],[75,179,215],[181,229,224]],180);
    glow(c,335,43,55,'#ffffc070');disc(335,43,15,'#fff4b1');
    for(let i=0;i<25;i++){const x=Math.floor(rand()*W),y=Math.floor(20+rand()*55);disc(x,y,8+Math.floor(rand()*15),'#d4edf0');disc(x+10,y+4,9,'#f2f8eb');}
    mountain(145,'#7d9da8',41,1);mountain(155,'#557f89',24,3);
    rect(c,0,151,W,62,'#238f99');
    for(let i=0;i<230;i++){const x=rand()*W,y=151+rand()*63;rect(c,x,y,3+rand()*23,1,i%4?'#64d5cb':'#edffde');}
    rect(c,0,200,W,25,'#d9bd83');for(let i=0;i<65;i++)rect(c,rand()*W,200+rand()*20,2,1,'#b69a66');
    line(c,40,213,63,92,'#674638',8);line(c,44,210,66,93,'#b38553',3);
    for(let i=0;i<9;i++){const a=(i/8)*Math.PI*2;const ex=63+Math.cos(a)*45,ey=92+Math.sin(a)*25;line(c,63,92,ex,ey,'#245c49',5);for(let j=0;j<6;j++){const t=j/6,x=63+(ex-63)*t,y=92+(ey-92)*t;line(c,x,y,x+7,y+9,'#387f55',2);}}
  }
  const floor=scene===1?['#263e53','#365c6b','#a6bbc8']:scene===2?['#9d623d','#c48c51','#f5d2a1']:['#275a71','#347e92','#e7e1c5'];
  rect(c,0,216,W,64,floor[0]);for(let y=218;y<280;y+=7)rect(c,0,y,W,1,floor[1]);
  rect(c,0,216,W,2,floor[2]);rect(c,0,274,W,2,floor[2]);
  for(let x=0;x<W;x+=43)line(c,240+(x-240)*.43,216,x,279,floor[1]);
  line(c,365,216,326,274,floor[2]);line(c,365,216,457,216,floor[2]);line(c,326,274,479,274,floor[2]);
  for(let a=0;a<Math.PI*2;a+=.025)rect(c,345+83*Math.cos(a),245+25*Math.sin(a),2,1,floor[2]);
  return c.canvas;
}

function makeBall(frame) {
  const c = surface(21,21);
  const t = frame * Math.PI / 12;
  for (let y=-10;y<=10;y++) for (let x=-10;x<=10;x++) {
    const d = Math.hypot(x,y);
    if (d > RADIUS+.85) continue;
    const u = x*Math.cos(t)+y*Math.sin(t), v = y*Math.cos(t)-x*Math.sin(t);
    const seams = Math.min(Math.abs(u),Math.abs(v),Math.abs(Math.abs(u)-6+.064*v*v));
    const light = y-x*.46;
    const color = d > RADIUS-.35 ? ink : seams < .61 ? '#4e1b2c'
      : light < -6 ? '#ffde94' : light < -2 ? '#ff9940' : light < 3 ? '#ff6429'
      : light < 6 ? '#ec3f23' : '#a32435';
    rect(c,x+10,y+10,1,1,color);
  }
  return c.canvas;
}

function basket(c, y, night) {
  const steel = night ? '#776fbd' : '#b06074';
  const edge = night ? '#c3c5fc' : '#ffd093';
  // Weighted base, steel support and illuminated glass backboard.
  rect(c,431,245,49,4,'#140f2a99');
  rect(c,438,237,36,10,ink);
  rect(c,440,239,32,4,steel);
  rect(c,448,85,13,155,ink);
  rect(c,450,87,3,150,steel);
  rect(c,450,88,1,147,edge);
  rect(c,445,163,19,76,ink);
  rect(c,447,165,15,70,'#71304d');
  rect(c,448,166,9,68,'#d34249');
  rect(c,448,166,2,68,'#ff8561');
  for (let k=0;k<3;k++) {
    line(c,450,182+k*9,453,179+k*9,cream,2);
    line(c,453,179+k*9,456,182+k*9,cream,2);
  }
  for (const offset of [-34,1]) {
    line(c,431,y+offset,452,y+offset+15,ink,6);
    line(c,433,y+offset,452,y+offset+15,steel,2);
  }
  const h = y-56;
  rect(c,BOARD-2,h-2,17,72,ink);
  rect(c,BOARD,h,13,68,edge);
  rect(c,BOARD+2,h+2,10,64,'#453867');
  rect(c,BOARD+3,h+3,7,60,'#806c9c');
  line(c,BOARD+3,h+22,BOARD+9,h+7,'#c8c2f5',2);
  line(c,BOARD+3,h+28,BOARD+9,h+13,'#c8c2f5');
  rect(c,BOARD,h+34,9,25,'#ff724f');
  rect(c,BOARD+2,h+36,5,20,'#36365d');
  rect(c,BOARD+1,h+1,1,66,cream);
  rect(c,RIM-HALF-2,y-3,HALF*2+4,5,ink);
  rect(c,RIM-HALF,y-2,HALF*2+1,3,'#ff6f48');
}

function net(c, y, hit, front) {
  const tension = Math.max(0,1-hit*1.85);
  const end = y+31+Math.round(9*tension);
  const drift = tension ? Math.sin(hit*22)*tension*6 : 0;
  const color = front ? '#fff0cf' : '#9d82a8';
  const node = (u,v) => [RIM+(u-3)*(6.9-v*.79)+drift*v/4, y+(end-y)*v/4];
  for (let v=0;v<4;v++) for (let u=0;u<6;u++) {
    const d = (u+v)%2;
    line(c,...node(u+d,v),...node(u+1-d,v+1),color);
    if (front && u===0) {
      line(c,...node(0,v),...node(0,v+1),color);
      line(c,...node(6,v),...node(6,v+1),color);
    }
  }
  if (front) {
    rect(c,RIM-HALF-2,y,HALF*2+4,4,'#821b3b');
    rect(c,RIM-HALF-2,y,HALF*2+4,2,'#ff5738');
    rect(c,RIM-HALF,y,HALF*2,1,'#ffcf83');
  }
}

function trajectory(c,g) {
  if(!g.aiming || g.power===null)return;
  const b=launch(g.stage,g.power,g.angle),dt=13/Math.hypot(b.vx,b.vy);
  for(let i=1;i<=5;i++){const p=project(b,i*dt);rect(c,p.x-1,p.y-1,3,3,'#fff3d4');}
}

function banner(c, g) {
  if (g.mode==='time') {
    const left = Math.ceil(g.clock);
    label(c,'0:'+String(left).padStart(2,'0'),240,271,28,left<=10 ? '#ff6e61' : cream);
  }
}

function sparks(c, g) {
  const t=g.time-g.hit;
  if (t < .75 && !g.quiet) {
    for (let i=0;i<26;i++) {
      const a = i*2.4, speed=48+(i%7)*11;
      const x = RIM + Math.sin(a)*speed*t;
      const y = g.impact - (94+Math.cos(a)*speed)*t + t*t*215;
      rect(c,x,y,t<.4 ? 3 : 2,3,['#ff9160',cream,'#ffee78','#c2b5ff'][i%4]);
    }
  }
}

export function createCourtArt(canvas, invalidate) {
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  const balls = Array.from({length:24},(_,i)=>makeBall(i));
  const layers = [], scenes = [];
  function load(name) {
    const img = new Image();
    img.onload = () => { images[name] = img; invalidate(); };
    img.src = './assets/scene/'+name+'.png';
  }
  for(const name of assets) load(name);
  document.fonts.ready.then(invalidate);

  return function paint(g) {
    const night = g.night && images.noche && images['piso-noche'] ? 1 : 0;
    if (!images.santiago || !images.piso || !images.player) return;
    if(g.scene===0){
      const [sky,rail] = layers[night] ??= [skyline(night),fence(night)];
      c.drawImage(sky,0,0);
      const train=Math.round(480-(g.ambient*76+380)%1290);
      if(images.metro&&train>-342)c.drawImage(images.metro,train,144,338,23);
      c.drawImage(rail,0,0);
    }else{
      c.drawImage(scenes[g.scene]??=scenery(g.scene),0,0);
    }
    const y = Math.round(hoop(g.stage,g.time));
    const hit = g.time-g.hit;
    basket(c,y,night || g.scene===1 || g.scene===2);
    net(c,y,hit,false);
    const {x} = g.stage, b=g.ball;
    const winding = b && g.time<g.releaseAt;
    let frame = g.aiming || winding ? 1 : 0;
    if (b && !winding) frame = b.scored ? 4 : b.time < .14 ? 2 : 3;
    const jump = b && b.time<.34 && !g.quiet ? Math.round(Math.sin(Math.PI*b.time/.34)*6) : 0;
    rect(c,x-27,FLOOR-2,57,4,'#201337aa');
    rect(c,x-19,FLOOR+2,43,2,'#20133770');
    c.drawImage(images.player,frame*64,0,64,88,x-27,FLOOR-87-jump,64,88);
    if (!b && g.aiming) trajectory(c,g);
    let bx = x+20, by = FLOOR-87+(frame===1 ? 39 : 42);
    if (winding) {
      const lift = Math.max(0, 1-(g.releaseAt-g.time)/.065);
      bx-=4*lift;
      by-=34*lift;
    } else if (b) {
      bx=b.x;
      by=b.y;
      if (b.over && !g.quiet && b.y>=FLOOR-RADIUS) {
        const t=g.time-g.bounceAt;
        by=FLOOR-RADIUS-Math.min(145,b.vy*.43)*t+310*t*t;
        bx+=b.vx*t*.36;
      }
    }
    bx=Math.round(bx);
    by=Math.round(by);
    if (b) rect(c,bx-9,FLOOR,18,2,'#20133766');
    if (g.streak>=3) glow(c,bx,by,21,'#ff742bcc');
    if (b && !b.over && !g.quiet) {
      for(let i=1;i<=6;i++) {
        const p = project(b,-i*.012);
        if (i*.012 > b.time) break;
        c.globalAlpha = .55-i*.07;
        rect(c,p.x-3,p.y-3,8-i,8-i,g.streak>=3 ? '#ff7a36' : '#ffdb8a');
      }
      c.globalAlpha=1;
    }
    if (by < -5) {
      for(let i=0;i<=4;i++) rect(c,bx-i,28+i,i*2+1,1,'#ffba74');
    } else {
      c.drawImage(balls[b ? Math.floor(b.time*26)%24 : 2],bx-10,by-10);
    }
    net(c,y,hit,true);
    sparks(c,g);
    banner(c,g);
    if (g.stage.wind) label(c,g.stage.wind<0 ? '< Viento' : 'Viento >',239,24,18,'#b6f7ff');
    else if (g.stage.travel) label(c,'Aro móvil',239,22,17,'#b6f7ff');
    if (g.feedback && g.time-g.messageTime < 1.15) {
      const dy = g.quiet ? 0 : Math.round(Math.min(g.time-g.messageTime,.5)*20);
      label(c,g.feedback,240,69-dy,28,g.success ? '#ffdd7c' : cream);
    }
  };
}
