// Media cancha en Santiago, proyección para el juego de 480 × 280.
// Ejecutar node piso.mjs con ImageMagick en el PATH.
import { execFileSync } from 'node:child_process';

const W=480, H=64;
const sq=x=>x*x;
const clip=x=>Math.min(1,Math.max(0,x));
const bell=x=>Math.exp(-x*x);
const rgb=s=>s.match(/../g).map(n=>parseInt(n,16));
const blend=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*clip(f));

function floor(night) {
  const data=new Uint8ClampedArray(W*H*3);
  let seed=12494;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ink=(d,n)=>rgb(night?n:d);
  const dark=ink('110f2e','0d0c23'), deep=ink('211a49','191844');
  const near=ink('45346a','282954'), far=ink('815184','434688');
  const key=ink('b54463','723f82'), keyHi=ink('e86c6a','b25487');
  const sun=ink('ffac69','8091ff'), light=ink('ffeb9e','b7e9ff');
  const blue=ink('403c89','2e3c82'), edge=ink('ffca98','adafff');
  const painted=ink('ff9562','a4519a');
  const cold=ink('bb91ff','99cbff'), white=ink('fff3d2','dbedff');

  for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
    // Proyectar cada píxel al plano del suelo, 1 u. = 1 px a la altura de los pies.
    const z=1+(y-30)/208, u=240+(x-240)/z, v=(y-30)/(.128*z), a=Math.abs(v);
    const three=Math.hypot(u-397,v), circle=Math.hypot(u-290,v), center=Math.hypot(u-15,v);
    const arc=Math.hypot(u-397,v);
    const line=(r,w=3)=>Math.abs(r)<w;
    const inside=a<210&&u<436&&u>15;
    const side=1-bell((x-260)/223);
    let c=blend(near,far,1-y/H);
    let stripe=false;
    if (!inside) {
      c=blend(deep,near,.4);
      if (line(a-244,13)||line(u-466,12)) c=blend(c,painted,.62);
    } else {
      c=blend(c,deep,side*.81);
      if (center<69) c=blue;
      if (line(center-77,2)) c=blend(c,edge,.62);
      if(three<217) c=blend(c,blue,.23);
      if(three<207&&three>201) c=blend(c,painted,.57);
      if (u>=290&&a<76) c=blend(key,keyHi,1-y/H);
      if (circle<58) c=blend(key,keyHi,.35);
      if (line(three-217,3.5)||line(center-69)||
          (line(circle-58)&&(u<290||Math.sin(Math.atan2(v,u-290)*10)>0))||
          (u>287&&line(a-76,4))||(a<76&&line(u-290,1.5))||
          (a>=76&&a<100&&[330,350,371,412].some(t=>line(u-t,1.5)))||
          (line(arc-47)&&u<=397)||(line(a-47)&&u>397)) stripe=true;
    }
    if ((u<439&&u>13&&line(a-210,5))||(a<212&&(line(u-436,1.5)||line(u-15,1.5)))) stripe=true;
    if (stripe) c=edge;

    // Juntas del pavimento, reflejos y luz rasante sobre las dos áreas pintadas.
    if (y===14||y===30||y===49||Math.abs((u+59)%112-56)<.55) c=blend(c,dark,.24);
    if (y===15||y===31||y===50) c=blend(c,white,.09);
    const sunPath=bell((x-288)/87);
    c=blend(c,sun,sunPath*(.36-.19*y/H));
    c=blend(c,light,.3*bell((x-288)/22)*(1-y/H));
    c=blend(c,cold,.2*bell((x-56)/28)*(1-y/H));
    c=blend(c,dark,.76*bell(y/4)+.3*bell((y-67)/9)+.2*side);
    if (rnd()<.23) c=blend(c,rnd()<.5?dark:white,.08*rnd());
    data.set(c,(y*W+x)*3);
  }
  function dash(x,y,w,hue,alpha) {
    if(y<0||y>=H) return;
    for(let i=Math.max(0,x);i<Math.min(x+w,W);i++) {
      let off=(y*W+i)*3;
      for(let j=0;j<3;j++)data[off+j]+=(hue[j]-data[off+j])*alpha;
    }
  }
  // Facetas de luz horizontales sobre la pintura y pequeños desconchones.
  for(let j=0;j<770;j++) {
    const x=Math.floor(W*rnd()), y=Math.floor(H*rnd());
    const w=Math.floor(1+13*rnd()**3);
    dash(x,y,w,rnd()<.5?dark:cold,.17*rnd());
  }
  for (const [cx,hue,width,shine] of [[288,light,110,.91],[58,cold,43,.51],[423,sun,22,.47]]) {
    for(let j=0;j<170;j++) {
      const x=Math.floor(cx+(rnd()-rnd())*width), y=Math.floor(H*rnd());
      const opacity=shine*bell((x-cx)/(.32*width))*(1-y/H)*rnd();
      dash(x,y,Math.floor(1+18*rnd()**2),hue,opacity);
    }
  }
  const ppm=Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),Buffer.from(data)]);
  execFileSync('convert',['ppm:-','-strip','-define','png:compression-level=9',night?'piso-noche.png':'piso.png'],{input:ppm});
}
floor(false);
floor(true);
