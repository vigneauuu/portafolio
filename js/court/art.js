import { RADIUS, FLOOR, heldBall, preview, project, hoop } from './physics.js?v=98d7a245b57f';

const W = 480, H = 280, ink = '#140f2a', cream = '#fff3cc';
const assets = ['santiago','noche','metro','piso','piso-noche','player','tree','arena','beach'];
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

function basket(c, y, night, center, half) {
  const board=center+half+6;
  const steel = night ? '#776fbd' : '#b06074';
  const edge = night ? '#c3c5fc' : '#ffd093';
  // Weighted base, steel support and illuminated glass backboard.
  rect(c,431,245,49,4,'#140f2a99');
  rect(c,438,237,36,10,ink);
  rect(c,440,239,32,4,steel);
  rect(c,448,69,13,171,ink);
  rect(c,450,71,3,166,steel);
  rect(c,450,72,1,163,edge);
  rect(c,445,163,19,76,ink);
  rect(c,447,165,15,70,'#71304d');
  rect(c,448,166,9,68,'#d34249');
  rect(c,448,166,2,68,'#ff8561');
  for (let k=0;k<3;k++) {
    line(c,450,182+k*9,453,179+k*9,cream,2);
    line(c,453,179+k*9,456,182+k*9,cream,2);
  }
  for (const offset of [-34,1]) {
    line(c,board+5,y+offset,452,y+offset+15,ink,6);
    line(c,board+7,y+offset,452,y+offset+15,steel,2);
  }
  const h = y-56;
  rect(c,board-2,h-2,17,72,ink);
  rect(c,board,h,13,68,edge);
  rect(c,board+2,h+2,10,64,'#453867');
  rect(c,board+3,h+3,7,60,'#806c9c');
  line(c,board+3,h+22,board+9,h+7,'#c8c2f5',2);
  line(c,board+3,h+28,board+9,h+13,'#c8c2f5');
  rect(c,board,h+34,9,25,'#ff724f');
  rect(c,board+2,h+36,5,20,'#36365d');
  rect(c,board+1,h+1,1,66,cream);
  rect(c,center-half-2,y-3,2*half+8,5,ink);
  rect(c,center-half,y-2,2*half+5,3,'#ff6f48');
}

function net(c, y, hit, front, center, half) {
  const tension = Math.max(0,1-hit*1.85);
  const end = y+31+Math.round(9*tension);
  const drift = tension ? Math.sin(hit*22)*tension*6 : 0;
  const color = front ? '#fff0cf' : '#9d82a8';
  const node = (u,v) => [center+(u-3)*((half-1)/3-v*.79)+drift*v/4, y+(end-y)*v/4];
  for (let v=0;v<4;v++) for (let u=0;u<6;u++) {
    const d = (u+v)%2;
    line(c,...node(u+d,v),...node(u+1-d,v+1),color);
    if (front && u===0) {
      line(c,...node(0,v),...node(0,v+1),color);
      line(c,...node(6,v),...node(6,v+1),color);
    }
  }
  if (front) {
    rect(c,center-half-2,y,2*half+4,4,'#821b3b');
    rect(c,center-half-2,y,2*half+4,2,'#ff5738');
    rect(c,center-half,y,2*half-2,1,'#ffcf83');
  }
}

function trajectory(c, g) {
  const dots=preview(g.stage,g.aim);
  for (let i=0;i<dots.length;i++) {
    const p=dots[i], r=i<2 ? 3 : 2;
    c.globalAlpha=1-i*.13;
    rect(c,p.x-r,p.y-r,r*2+1,r*2+1,ink);
    rect(c,p.x-r+1,p.y-r+1,r*2-1,r*2-1,i ? cream : '#ffb15a');
  }
  c.globalAlpha=1;
}

function sparkle(c,x,y,color) {
  rect(c,x-2,y,5,1,color);
  rect(c,x,y-2,1,5,color);
}
function atmosphere(c,place,t) {
  if (place==='tree') {
    for (let i=0;i<20;i++) {
      const phase=i*5.3+t*.7, x=10+i*23+14*Math.sin(phase), y=178+20*Math.cos(phase*1.7);
      const brightness=(1+Math.sin(phase*2.9))*.5;
      if (brightness<.4) continue;
      c.globalAlpha=brightness;
      glow(c,x,y,6,'#dafa6255');
      rect(c,x,y,brightness>.95 ? 2 : 1,1,'#e6ff7b');
    }
    c.globalAlpha=1;
    const u=(t+1.5)%11;
    if (u<1.1) {
      const x=405-99*u, y=14+52*u;
      c.globalAlpha=Math.sin(u*Math.PI/1.1);
      line(c,x,y,x+18,y-10,'#a5d8ff77');
      rect(c,x,y,2,1,'#e9f1ff');
      c.globalAlpha=1;
    }
  } else if (place==='beach') {
    for (let i=0;i<3;i++) {
      const x=510-(t*23+115)%605+i*19;
      const y=84+Math.sin(t*1.4+i)*4+i*6;
      const h=Math.round(2.5*Math.sin(t*5+i)-1);
      for (const s of [-1,1]) {
        line(c,x,y,x+s*3,y+h-1,'#27244e');
        line(c,x+s*3,y+h-1,x+s*6,y+h,'#27244e');
      }
    }
    for (let i=0;i<11;i++) if (Math.sin(i*9.7+t*4)>.84) {
      sparkle(c,90+i*28,155+9*Math.sin(i*11.7),'#fffce2');
    }
  } else if (place==='arena') {
    // Camera flashes across three tiers of seats.
    const n=Math.floor(t*2.4), f=t*2.4-n;
    if (f<.45) {
      const x=29+n*151%410, y=97+39*(n%3)+n*13%16;
      c.globalAlpha=1-f/.45;
      glow(c,x,y,9,'#cbecffcc');
      sparkle(c,x,y,'#fff');
      c.globalAlpha=1;
    }
  }
}

function wind(c,g) {
  const force=g.stage.wind;
  if (!force) return;
  const dir=Math.sign(force), count=Math.abs(force)>75 ? 3 : 2;
  const start=55-dir*5*(count-1);
  rect(c,32,254,47,19,'#100e27da');
  for (let i=0;i<count;i++) {
    const x=start+i*dir*10;
    const color=cream;
    line(c,x-3*dir,258,x+dir*2,262,color,2);
    line(c,x+2*dir,262,x-3*dir,266,color,2);
  }
  for(let i=0;i<6;i++) {
    const x=(g.ambient*force*1.8+i*78+50)%550;
    const y=49+i*23;
    rect(c,x<0?x+550:x,y,10+i*2,1,'#d3f8ff90');
  }
}

function sparks(c, g) {
  const t=g.time-g.hit;
  if (t < .75 && !g.quiet) {
    for (let i=0;i<26;i++) {
      const a = i*2.4, speed=48+(i%7)*11;
      const x = g.impact.x + Math.sin(a)*speed*t;
      const y = g.impact.y - (94+Math.cos(a)*speed)*t + t*t*215;
      rect(c,x,y,t<.4 ? 3 : 2,3,['#ff9160',cream,'#ffee78','#c2b5ff'][i%4]);
    }
  }
}

export function createCourtArt(canvas, invalidate) {
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  const balls = Array.from({length:24},(_,i)=>makeBall(i));
  const layers = [];
  function load(name) {
    const img = new Image();
    img.onload = () => { images[name] = img; invalidate(); };
    img.src = './assets/scene/'+name+'.webp';
  }
  const preload = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    preload.disconnect();
    for (const name of assets) load(name);
  }, {rootMargin:'600px'});
  preload.observe(canvas);
  document.fonts.ready.then(invalidate);

  function backdrop(g,place) {
    if (place!=='santiago' && images[place]) {
      c.drawImage(images[place],0,0);
      if (!g.quiet) atmosphere(c,place,g.ambient);
      return;
    }
    const night=g.night && images.noche && images['piso-noche'] ? 1 : 0;
    const [sky,rail]=layers[night] ??= [skyline(night),fence(night)];
    c.drawImage(sky,0,0);
    const train=Math.round(480-(g.ambient*76+380)%1290);
    if (images.metro && train>-342) c.drawImage(images.metro,train,144,338,23);
    c.drawImage(rail,0,0);
  }
  return function paint(g) {
    if (!images.santiago || !images.piso || !images.player) return;
    if (g.from && !g.quiet) {
      // A stepped wipe swaps only the scenery. The court remains playable.
      backdrop(g,g.from);
      const progress=(g.time-g.changeAt)/.4;
      c.save();
      c.beginPath();
      for(let y=0;y<H;y+=10) c.rect(0,y,Math.max(0,Math.round(progress*62-y/20)*10),10);
      c.clip();
      backdrop(g,g.place);
      c.restore();
    } else backdrop(g,g.place);
    const target=hoop(g.stage,g.time);
    const y=Math.round(target.y), center=Math.round(target.x);
    const night=g.place==='tree' || g.place==='arena' || (g.place==='santiago' && g.night);
    const hit=g.time-g.hit;
    basket(c,y,night,center,g.stage.half);
    net(c,y,hit,false,center,g.stage.half);
    const {x}=g.stage, b=g.ball;
    let frame=g.aim ? 2 : 0;
    if (b) frame=b.scored ? 4 : b.time<.12 ? 2 : 3;
    const jump=b && b.time<.34 && !g.quiet ? Math.round(Math.sin(Math.PI*b.time/.34)*6) : 0;
    rect(c,x-27,FLOOR-2,57,4,'#201337aa');
    rect(c,x-19,FLOOR+2,43,2,'#20133770');
    c.drawImage(images.player,frame*64,0,64,88,x-27,FLOOR-87-jump,64,88);
    if (g.aim) trajectory(c,g);
    let {x:bx,y:by}=b || heldBall(g.stage,g.aim);
    if (b) {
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
    if (!g.attempts && !g.aim && !g.menu) {
      // Four pixel corners hint at the starting point, clear of the ball.
      for (const dx of [-1,1]) for (const dy of [-1,1]) {
        const cx=bx+dx*15, cy=by+dy*15;
        rect(c,cx,cy,-dx*6,-dy*2,cream);
        rect(c,cx,cy,-dx*2,-dy*6,cream);
      }
    }
    if (by < -5) {
      for(let i=0;i<=4;i++) rect(c,bx-i,28+i,i*2+1,1,'#ffba74');
    } else {
      c.drawImage(balls[b ? Math.floor(b.time*26)%24 : 2],bx-10,by-10);
    }
    net(c,y,hit,true,center,g.stage.half);
    sparks(c,g);
    wind(c,g);
    if (g.feedback && g.time-g.messageTime < 1.15) {
      const dy = g.quiet ? 0 : Math.round(Math.min(g.time-g.messageTime,.5)*20);
      label(c,g.feedback,240,69-dy,28,g.success ? '#ffdd7c' : cream);
    }
  };
}
