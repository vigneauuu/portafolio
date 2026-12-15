// En la costa. Fondo del juego en 480 × 280, dibujado a escala nativa.
// Ejecutar node beach.mjs en un directorio con ImageMagick.
import { execFileSync } from 'node:child_process';
const W=480, H=280, data=new Uint8ClampedArray(W*H*3);
const min=Math.min,max=Math.max,round=Math.round,floor=Math.floor,abs=Math.abs,sin=Math.sin,cos=Math.cos,sq=x=>x*x;
const clip=(t)=>min(1,max(0,t));
const lerp=(a,b,t)=>a+(b-a)*t;
let seed=332207;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rand=(a,b)=>lerp(a,b,random());
const ri=(a,b)=>floor(rand(a,b+1));
const pick=a=>a[ri(0,a.length-1)];
const palette={};
function col(s){if(typeof s!=='string')return s;return palette[s]??=s.match(/../g).map(x=>parseInt(x,16))}
function mix(a,b,t){a=col(a);b=col(b);t=clip(t);return a.map((v,i)=>lerp(v,b[i],t))}
function ramp(stops,t){let a=stops[0]; for(let j=1;j<stops.length;j++){let b=stops[j];if(t<=b[0])return mix(a[1],b[1],(t-a[0])/(b[0]-a[0]));a=b}return col(a[1])}
function pixel(x,y,c,a=1){x=round(x);y=round(y);if(x<0||y<0||x>=W||y>=H||a<=0)return;c=col(c);let i=(y*W+x)*3;for(let k=0;k<3;k++)data[i+k]=a>=1?c[k]:lerp(data[i+k],c[k],a)}
function rect(x,y,w,h,c,a=1){x=round(x);y=round(y);c=col(c);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixel(i,j,c,a)}
function line(x,y,ex,ey,c,a=1){let n=max(1,abs(round(ex-x)),abs(round(ey-y)));for(let i=0;i<=n;i++)pixel(lerp(x,ex,i/n),lerp(y,ey,i/n),c,a)}
function poly(ps,c,a=1){let ys=ps.map(p=>p[1]);for(let y=round(min(...ys));y<=round(max(...ys));y++){let xs=[];for(let i=0;i<ps.length;i++){let [x1,y1]=ps[i],[x2,y2]=ps[(i+1)%ps.length];if((y1>y)===(y2>y))continue;xs.push(round(lerp(x1,x2,(y-y1)/(y2-y1))))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,c,a)}}
function oval(x,y,w,h,c,a=1){for(let v=-floor(h);v<=h;v++){const dx=round(w*Math.sqrt(1-sq(v/h)));rect(x-dx,y+v,dx*2+1,1,c,a)}}
function glow(x,y,w,h,c,a=1){for(let j=max(0,floor(y-h));j<min(H,y+h);j++)for(let i=max(0,floor(x-w));i<min(W,x+w);i++)pixel(i,j,c,a*sq(clip(1-sq((i-x)/w)-sq((j-y)/h))))}
function hash(x,y){let v=Math.imul(84246289,x)+Math.imul(1274827,y)|0;v=Math.imul(0x45d9f3b,v^(v>>>16));v=Math.imul(0x45d9f3b,v^(v>>>16));return (v^(v>>>16)>>>0)/2147483648}
function noise(x,y){let u=floor(x),v=floor(y);return lerp(lerp(hash(u,v),hash(u+1,v),x-u),lerp(hash(u,v+1),hash(u+1,v+1),x-u),y-v)}
function grain(x,y){return .54*noise(x,y)+.28*noise(x*2.07,y*2.07)+.14*noise(x*4.22,y*4.22)+.075*noise(x*8.36,y*8.36)}

// Cielo, cúmulos y rayos del sol.
const sky = [[0,'173c89'],[24,'166cb9'],[57,'2dadd9'],[83,'75d8ed'],[114,'b0efee'],[136,'ffedca']];
const X=275,Y=55;
for(let y=0;y<142;y++)for(let x=0;x<W;x++) {
  let color=ramp(sky,y+noise(x/39,y/3)*1.5);
  let a=Math.atan2(y-Y,x-X),d=Math.hypot(y-Y,x-X);
  let beams=.5+.5*sin(a*16+.7*cos(a*3));
  let shine=.13*beams**4*clip(1-d/170)+.38*clip(1-d/95);
  pixel(x,y,mix(color,'fffad3',shine));
}
glow(X,Y,33,33,'fff3ad',.73);
glow(X,Y,19,19,'fffeb8',.88);
oval(X,Y,11,11,'ffffd9');
function cumulus(x,y,w,h,alpha=1) {
  const puffs=[];
  for(let i=0;i<28;i++){
    const u=rand(-.97,.97);
    const r=rand(.18,.56)*(.51+.55*(1-abs(u)));
    const level=max(0,1-u*u)**2;
    puffs.push([x+w*u,y-h*(rand(.15,.66)*level+.03),min(w*.31,h*r*1.46),h*r]);
  }
  for(let j=round(y-h*1.3);j<y+h*.38;j++)for(let i=round(x-w*1.2);i<x+w*1.2;i++){
    let p=grain(i/8,j/4),lum=100;
    const u=(i-x)/w,v=(j-y)/h;
    let dist=1-(u*u+v*v*26);
    for(const [xx,yy,rx,ry] of puffs) {
      const dy=(j-yy)/ry,dx=(i-xx)/rx;
      const d=1-dx*dx-dy*dy;
      dist=max(d,dist);
      if(d+p*.33>0)lum=min(lum,dy-dx*.27*Math.sign(X-i)+.033*(i-x)/w+p*.55);
    }
    if(dist+p*.34<0 || v>.23+p*.11)continue;
    let shade=v>-.06+p*.13?5:v>-.38+p*.18?4:2;
    if(lum<-.63)shade=min(shade,0);
    else if(lum<-.18)shade=min(shade,1);
    else if(lum<.28)shade=min(shade,3);
    if(v>.18 || (lum===100&&v>=0))shade=5;
    const pal=['ffffef','fff6e3','ffebda','dbf2f3','c1e1ed','90caeb'];
    pixel(i,j,pal[shade],alpha);
  }
}
for(const puff of [[50,80,80,57],[116,87,66,35],[155,96,40,21],[212,107,58,14,.74],
  [480,63,103,55],[428,79,85,60],[365,91,60,35],[331,100,39,24],[285,108,60,12,.8],
  [478,103,84,28],[83,108,95,22]]) cumulus(...puff);
for(let i=0;i<94;i++){
 const x=ri(-20,467),y=ri(33,124);
 if(abs(x-X)<34&&abs(y-Y)<24)continue;
 rect(x,y,ri(2,21),1,pick(['fff5d9','f9ffff','feffff']),rand(.12,.65));
}
for(const p of [[198,41,34,1],[338,34,24,1],[238,90,19,1],[96,57,21,2]]) {
 const [x,y,w,h]=p;rect(x,y,w,h,'fffbe9',.76);
 rect(x-13,y+2,w/2,1,'fffbe9',.5);
}

// Costa del Pacífico con laderas urbanizadas y roqueríos.
function hills(path,base,colors,rough,blocks=0){
 let segment=0,jitter=ri(12,455),profile=[];
 const start=path[0][0],end=path.at(-1)[0];
 for(let x=start;x<end;x++) {
   while(x>path[segment+1][0])segment++;
   const [a,b]=path[segment],[c,d]=path[segment+1];
   const top=round(lerp(b,d,(x-a)/(c-a))+rough*grain(x/7,jitter));
   profile[x]=top;
   for(let y=top;y<=base;y++) {
     const shine=grain(x/8-y*.079,(y+jitter)/25)+.15*grain(x/2,y/5);
     const tone=colors[shine>.3?2:shine>-.15?1:0];
     pixel(x,y,mix(tone,'6bb8dc',.2*clip((y-top)/20)));
   }
 }
 for(let j=0;j<blocks;j++){
   let x=ri(start,end-3),w=ri(1,4),y=ri(profile[x],base-1);
   if(y>base-3)continue;
   rect(x,y,w,ri(1,3),'7186bc');
   rect(x,y,w-1,1,pick(['fff4cc','ffc0a0','afcfe6']));
 }
}
hills([[0,73],[66,94],[132,112],[154,109],[178,118],[200,123],[222,132]],134,['6199c9','81b2d9','a0c5e1'],3);
hills([[246,131],[285,126],[332,111],[342,110],[350,111],[370,104],[406,107],[463,80],[480,75]],133,['739acd','86b1d5','9dc8dd'],3);
hills([[305,132],[343,124],[363,125],[417,105],[447,111],[476,96],[480,94]],138,['416cb0','567cb6','7c99c1'],3,105);
hills([[0,82],[25,85],[39,89],[63,98],[86,99],[114,110],[143,115],[186,132]],137,['4061a7','577ab6','80a3c0'],3.9,155);
for(let i=0;i<18;i++){
 const x=ri(13,78),w=ri(3,8),y=ri(94,120);
 rect(x,y,w,130-y,'486aa1');rect(x,y,w-2,125-y,'c2d5dd');
 for(let j=y+2;j<124;j+=3)rect(x,j,w,1,'6688b7');
}
const sea=[[131,'277eb1'],[134,'1e86b5'],[144,'197da9'],[153,'13a8bb'],[163,'15c4bd'],[178,'79e5cb'],[192,'ffe1ad']];
for(let y=131;y<205;y++)for(let x=0;x<W;x++){
 const dy=y-131;
 let q=grain(x*.044+y*.04,y/3),a=noise(x/(8+dy*.34),y);
 let value=y+q*4+a*1.25;
 let c=ramp(sea,value);
 c=mix(c,'35ffe2',.18*clip(a+.33));
 c=mix(c,'1d548b',clip(-q*.63-a*.13+.3*max(0,1-abs(x-51)/112,.82-abs(x-480)/85)));
 c=mix(c,'a3f6e5',.34*clip(1-abs(x-X)/(28+dy*1.25)));
 pixel(x,y,c);
}
rect(0,131,W,1,'32619f',.68);
for(let i=0;i<730;i++) {
 let y=ri(132,181),x=ri(0,479);
 rect(x,y,ri(1,round((y-127)*.15)+3),1,pick(['e8ffd6','fffbdd','4eefdf','2b58a2']),rand(.09,.58));
}
for(let i=0;i<350;i++) {
 const y=ri(132,177),r=25+(y-130)*1.75,x=round(X+rand(-1,1)*rand(0,r));
 rect(x,y,ri(1,6),1,'fffad3',.5*random()+.42);
}
function rock(x,y,w,h){
 const ps=[[x-w,y],[x-w*.7,y-h*.45],[x-w*.54,y-h*.78],[x-w*.14,y-h],[x+w*.4,y-h*.72],[x+w,y+1]];
 poly(ps,'253e75');
 poly([ps[3],ps[4],ps[5],[x+w*.3,y-1]],'446395');
 poly([ps[2],ps[3],ps[4],[x+w*.04,y-h*.66]],'a58093');
 line(x-w,y+1,x+w*.84,y+1,'d5fff2',.75);
}
hills([[365,146],[390,136],[407,129],[419,130],[423,125],[445,122],[480,109]],146,['1c4870','315c83','42799b'],3.4);
hills([[0,110],[42,118],[64,123],[105,125],[126,127],[139,142]],142,['394880','43659a','686c9c'],3.4);
for(let j=0;j<27;j++) {
 let x=j<11?ri(346,480):ri(0,141);
 rock(x,ri(141,148),ri(4,19),ri(3,12));
}
for(let j=0;j<39;j++){
 const x=j<23 ? ri(22,131) : ri(378,469),y=ri(145,150);
 rect(x,y,ri(2,13),1,pick(['e7fff1','9bc9d4','0c4783']),rand(.26,.83));
}
// Faro costero en el rompeolas.
function lighthouse(x,y){
 const dark='323867',light='fff1d3';
 rect(x-14,y-9,25,8,'7380ae');
 rect(x-12,y-8,16,7,light);
 rect(x-15,y-10,28,3,'dc4966');
 rect(x-15,y-10,28,1,'ff996b');
 for(let u=0;u<4;u++)rect(x-13+u*5,y-6,2,3,dark);
 for(let v=0;v<23;v++){
   let h=v<4?6:v<15?5:4,d=5<=v&&v<10||v>=19;
   rect(x-h,y-v,2*h+1,1,d?'a82e59':'919bcb');
   rect(x-h+4,y-v,2*h-3,1,d?'fa5e51':light);
   if(v%7===5||v%7===6)pixel(x,y-v,dark);
 }
 rect(x-6,y-24,13,2,dark);
 rect(x-3,y-30,7,6,dark);
 rect(x-1,y-29,4,4,'ffb355');
 rect(x,y-29,2,3,'ffffca');
 for(let u=-5;u<=5;u+=10)rect(x+u,y-27,1,3,dark);
 rect(x-6,y-27,13,1,dark);
 poly([[x-5,y-30],[x,y-35],[x+5,y-30]],'ed4356');
 rect(x-5,y-31,11,1,'a33058');
 rect(x,y-37,1,4,dark);
}
lighthouse(105,130);
rock(119,139,22,8);rock(95,143,13,7);rock(135,142,12,6);
rock(153,145,7,4);rock(173,141,4,2);
function sail(x,y,s){
 const a=(u,v)=>[x+u*s,y+v*s];
 poly([a(-9,0),a(10,-1),a(7,2),a(-6,2)],'254580');
 line(...a(-8,0),...a(9,-1),'fff7db');
 line(...a(0,-21),...a(0,0),'445283');
 poly([a(1,-21),a(1,-3),a(9,-4)],'ffffe3');
 poly([a(1,-14),a(1,-10),a(6,-10),a(5,-14)],'fc6160');
 poly([a(-1,-18),a(-7,-3),a(-1,-3)],'ffebbf');
 rect(x-15*s,y+3*s,24*s,1,'effff3',.8);
}
sail(220,146,1);sail(306,136,.45);
for(let j=0;j<21;j++){
 const x=ri(172,355),y=ri(134,166);
 line(x-1,y,x+1,y,'fffdeb');line(x,y-1,x,y+1,'ffffed');
}

// Espuma en tres franjas. Recorta las crestas contra la arena húmeda.
const surf=(x,i)=>sin(x*.057+i*1.8)*1.35+noise(x/22,i*2.25)*2+grain(x/13,i*3.93)*1.6;
for(let x=0;x<480;x++){
 const a=178+surf(x,3);
 for(let y=round(a);y<219;y++){
   const d=y-a+grain(x*.21,y/1.85)*2;
   let c=ramp([[0,'7fdccc'],[2,'f5e7bd'],[4,'dfae80'],[8,'ffd995'],[12,'ffe7a8'],[20,'f4ae71'],[29,'db8566'],[38,'8a5472']],d);
   if(random()<.075)c=mix(c,pick(['ffefb0','a86552','d8825c']),.55);
   pixel(x,y,c);
 }
 for(let i=0;i<3;i++){
   const center=[155,166,181][i]+surf(x,i+1);
   const opacity=[.6,.97,1][i];
   for(let y=round(center)-6;y<center+4;y++){
     let d=y-center+grain(x/4,y*.64)*1.81;
     const foam=grain(x/13,y/4+i);
     if(d< -4&&d>-5.3)pixel(x,y,'209ab2',.37);
     if(d< -2 && d>= -4)pixel(x,y,'9df9dc',.75);
     if(d>=-2&&d<1.2&&foam<.52)pixel(x,y,d<.26?'ffffec':'dcfff4',opacity);
     if(d>=1&&d<2.5)pixel(x,y,['117daa','1794a6','8f7a79'][i],.33);
   }
 }
}
for(let i=0;i<180;i++){
 let x=ri(0,479),y=ri(153,183);
 rect(x,y,ri(1,7),1,'fffdeb',rand(.24,.82));
}
for(let i=0;i<250;i++){
 let x=ri(0,479),y=ri(183,206);
 rect(x,y,ri(1,8),1,pick(['f4a46f','fff1b8','fffacb']),rand(.4,.88));
}
function umbrella(x,y,w,palette,flip=1){
 const shadow='754962',pole='894558';
 oval(x-4*flip,y,w*.82,2,shadow,.41);
 let top=y-w*1.58;
 line(x,y,x+3*flip,top,pole);
 line(x+1,y,x+3*flip+1,top,'ffc076');
 x+=3*flip;
 const canopy=(u,v)=>[x+(u-v*.15)*w*flip,top+(v+u*.15)*w];
 const points=[[-1,.49],[-.64,.43],[-.29,.4],[.1,.4],[.52,.43],[1,.52]];
 for(let i=0;i<5;i++){
   let [l,t]=points[i],[r,b]=points[i+1];
   const hue=i%2===0?palette:'fff4ce';
   poly([canopy(l,t),canopy(r,b),canopy(r-.025,b+.16),canopy(l+.065,t+.14)],mix(hue,'351f61',.48));
   poly([canopy(0,0),canopy(.37*l,.07),canopy(.76*l,t*.52),canopy(l,t),canopy(r,b),canopy(.76*r,b*.52),canopy(.37*r,.07)],mix(hue,'fff4b6',.22));
 }
 pixel(x,top-1,'773e56');
}
umbrella(359,193,14,'ff4b42',-1);
umbrella(402,189,9,'2775dd',1);
umbrella(149,197,9,'18bac4',1);
umbrella(69,198,16,'f04d58',1);
poly([[333,193],[346,194],[338,196],[324,195]],'f65e52');
poly([[377,195],[386,194],[396,196],[383,197]],'168eb5');
for(let i=0;i<5;i++)rect(331+i*3,194,2,1,'fff6b9');
oval(344,190,2,2,'ffe967');pixel(345,190,'f6595c');
oval(236,188,11,1,'cf855f',.5);
poly([[223,188],[231,186],[245,187],[239,188]],'ff725c');

// Baranda de la costanera.
function railing(){
 for(let x=-21;x<W;x+=49){
   for(let i=0;i<50;i++) {
     const y=194+round(5*sin(Math.PI*i/49));
     pixel(x+i,y,'653d57');pixel(x+i,y-1,'be7359');
     if(i%4===0)pixel(x+i,y-1,'fec47c');
   }
   rect(x-3,192,6,17,'32233f');
   rect(x-2,192,5,16,'704056');
   rect(x+1,192,2,15,'b3644f');
   rect(x+2,191,1,13,'f79f5b');
   rect(x-2,190,5,1,'5a385c');
   rect(x-3,191,6,1,'e5835b');
   rect(x-3,194,6,1,'faad70');
   rect(x-3,196,6,1,'aa6454');
 }
 rect(0,206,480,10,'242548');
 rect(0,205,480,2,'ffbb70');
 rect(0,207,480,2,'ab5c58');
 rect(0,209,480,2,'643957');
 for(let i=0;i<W;i+=17)rect(i,205,1,4,'281e44',.62);
 for(let i=0;i<205;i++)rect(ri(0,W),ri(205,210),ri(1,7),1,pick(['f0ad62','483857']),rand(.15,.6));
}
railing();

// Palmeras de la avenida.
function palm(tx,ty,base,scale,dir){
 const position=(x,y)=>[tx+dir*x*scale,ty+y*scale];
 const curve=(a,b,c,t)=>lerp(lerp(a,b,t),lerp(b,c,t),t);
 const getX=t=>curve(tx,tx-39*scale*dir,base,t);
 let physicalHeight=208-ty;
 for(let j=0;j<physicalHeight;j++){
   const t=j/physicalHeight, x=getX(t),w=round(scale*(3+5*t+t**9*4));
   for(let i=-w;i<=w;i++){
     const u=i*dir/w,depth=t<.26?'241d48':'382240';
     const joint=(j/scale-u*u*2-u*1.5)%8;
     const color=u>.9?'f8a15a':u>.54?'9f5357':u>-.1?'623154':depth;
     let c=mix(color,'131732',joint<1.5?.57:joint>7?.32:.04);
     if(random()<.07)c=mix(c,'ff9066',.19);
     if(t<.24)c=mix(c,depth,1-t*4);
     pixel(x+i,ty+j,c);
   }
 }
 const dark='0a2042',mid='06404d',hi='066157',lit='308958';
 // x e y de la punta, curvatura, ancho y profundidad de cada hoja.
 const fronds=[[-4,-46,11,12,1],[30,-54,12,10,1],[-70,-14,19,12,1],[-39,-21,22,12,1],[20,-32,13,9,1],[53,-14,14,13,1],
   [-67,32,26,16,1],[-36,49,15,17,1],[46,42,24,18,1],[7,45,20,15,1],
   [68,11,25,17,0],[-52,3,25,15,0],[36,-8,31,13,0],[52,22,21,16,0],[-26,30,13,12,0],[21,39,8,13,0]];
 function leaf(x,y,arc,w,behind){
   const light=behind?hi:lit,main=behind?mid:hi,shade=behind?dark:'092e43';

   const bend=abs(x)<23?Math.sign(x)*(y>0?12:-6):0;
   const calc=(t,dy=0)=>position(x*t+bend*4*t*(1-t),y*t-arc*4*t*(1-t)+dy);
   let last=calc(0);
   for(let i=0;i<48;i++){
     const t=i/47;
     const curr=calc(t),next=calc(t+.03);
     const [sx,sy]=curr;
     const a=(1-t)*.96;
     const width=w*(.4+.6*sin(Math.PI*t))*(1-t**3);
     const length=width*rand(.8,1.1);
     const slant=Math.sign(x)*length*(.09+1.2*a)+rand(-2.5,2.5);
     const across=clip((y-arc*4*(1-2*t))/50);
     if((across>.25 && random()<.8)||(abs(x)<14 && random()<.53)) {
       const dx=length*rand(.34,.89)*dir*Math.sign(x);
       const blade=(u,v)=>[sx-u*dx*scale,sy+v*length*scale];
       const color=pick([shade,main,shade]);
       poly([curr,blade(.84,.34),blade(1,.95),blade(.6,.52)],color);
       line(...curr,...blade(.84,.34),pick([main,shade]));
     }
     if(random()<.88){
       const end=[sx+slant*dir*scale,sy+length*scale];
       const elbow=[sx+slant*.7*dir*scale,sy+length*.35*scale];
       const color=pick([shade,shade,main]);
       poly([curr,next,elbow,end],color);
       line(...curr,...elbow,color);
       line(...elbow,...end,color);
       if(random()<.59)line(...curr,...elbow,light);
       if(!behind&&random()<.23)line(...elbow,...end,main);
     }
     line(...last,...curr,shade);
     if(t<.73)line(...calc(t,2),...calc(t+.02,2),shade);
     last=curr;
   }
   for(let i=0;i<60;i++){
     const t=i/60;
     line(...calc(t),...calc(t+.019),i%7===0?light:main);
     if(random()<.7)line(...calc(t),...calc(t+.016,-rand(0,3.4)*sin(t*Math.PI)),light);
     if(!behind&&t>.25&&random()<.4)pixel(...calc(t,-.8),'8bb85a');
     if(!behind&&t>.42&&t<.78)pixel(...calc(t),'77af49');
   }
 }
 for(const frond of fronds)leaf(...frond);
 for(let i=0;i<8;i++){
   const xx=tx+ri(-6,6)*scale,yy=ty+ri(0,10)*scale;
   oval(xx,yy,2*scale,3*scale,'392243');pixel(xx+1,yy-2,'a65845');
 }
}
palm(486,49,495,1.04,-1);
palm(46,55,18,1.1,1);
function grass(x,y,h){
  for(let i=0;i<45;i++){
    let dx=rand(-h,h),dy=rand(.18*h,h)*clip(1.22-abs(dx)/h);
    let tone=pick(['10244b','07505a','14785d','1e8f60','07605b']);
    poly([[x-4,y],[x+dx*.36,y-dy*.8],[x+dx,y-dy],[x+3,y]],tone);
    if(random()<.4)line(x+dx*.36,y-dy*.8,x+dx,y-dy,pick(['91b956','d2c350']));
  }
}
for(let x=-5;x<95;x+=7)grass(x,210,ri(10,35)*(1-x/99));
for(let x=402;x<491;x+=8)grass(x,210,ri(10,43)*(x-401)/87);

// Misma perspectiva de la cancha de Santiago sobre pintura azul y coral.
function court(){
  const H=64;
  const dark=col('172052'), deep=col('1b3066');
  const near=col('266295'), far=col('3eaeb7');
  const key=col('de5157'), keyHi=col('fc8858');
  const sun=col('ffe6a7'), light=col('fff6bf');
  const blue=col('243d91'), edge=col('fff0b7');
  const painted=col('ffbd51');
  const cold=col('3cdcc8'), white=col('fff3d2');
  const bell=x=>Math.exp(-x*x);
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
    // Proyectar cada píxel al plano del suelo, 1 u. = 1 px a la altura de los pies.
    const z=1+(y-30)/208, u=240+(x-240)/z, v=(y-30)/(.128*z), a=Math.abs(v);
    const three=Math.hypot(u-397,v), circle=Math.hypot(u-290,v), center=Math.hypot(u-15,v);
    const arc=Math.hypot(u-397,v);
    const line=(r,w=3)=>Math.abs(r)<w;
    const inside=a<210&&u<436&&u>15;
    const side=1-bell((x-260)/223);
    let c=mix(near,far,1-y/H);
    let stripe=false;
    if (!inside) {
      c=mix(deep,near,.4);
      if (line(a-244,13)||line(u-466,12)) c=mix(c,painted,.62);
    } else {
      c=mix(c,deep,side*.81);
      if (center<69) c=blue;
      if (line(center-77,2)) c=mix(c,edge,.62);
      if(three<217) c=mix(c,blue,.23);
      if(three<207&&three>201) c=mix(c,painted,.57);
      if (u>=290&&a<76) c=mix(key,keyHi,1-y/H);
      if (circle<58) c=mix(key,keyHi,.35);
      if (line(three-217,3.5)||line(center-69)||
          (line(circle-58)&&(u<290||Math.sin(Math.atan2(v,u-290)*10)>0))||
          (u>287&&line(a-76,4))||(a<76&&line(u-290,1.5))||
          (a>=76&&a<100&&[330,350,371,412].some(t=>line(u-t,1.5)))||
          (line(arc-47)&&u<=397)||(line(a-47)&&u>397)) stripe=true;
    }
    if ((u<439&&u>13&&line(a-210,5))||(a<212&&(line(u-436,1.5)||line(u-15,1.5)))) stripe=true;
    if (stripe) c=edge;

    // Juntas del pavimento, reflejos y luz rasante sobre las dos áreas pintadas.
    if (y===14||y===30||y===49||Math.abs((u+59)%112-56)<.55) c=mix(c,dark,.24);
    if (y===15||y===31||y===50) c=mix(c,white,.09);
    const sunPath=bell((x-275)/87);
    c=mix(c,sun,sunPath*(.15-.09*y/H));
    c=mix(c,light,.16*bell((x-275)/22)*(1-y/H));
    c=mix(c,cold,.2*bell((x-56)/28)*(1-y/H));
    c=mix(c,dark,.47*bell(y/3)+.3*bell((y-67)/9)+.2*side);
    if (random()<.23) c=mix(c,random()<.5?dark:white,.08*random());
    pixel(x,y+216,c);
  }
  function dash(x,y,w,hue,alpha) {
    if(y<0||y>=H) return;
    for(let i=Math.max(0,x);i<Math.min(x+w,W);i++) {
      let off=((y+216)*W+i)*3;
      for(let j=0;j<3;j++)data[off+j]+=(hue[j]-data[off+j])*alpha;
    }
  }
  // Facetas de luz horizontales sobre la pintura y pequeños desconchones.
  for(let j=0;j<770;j++) {
    const x=Math.floor(W*random()), y=Math.floor(H*random());
    const w=Math.floor(1+13*random()**3);
    dash(x,y,w,random()<.5?dark:cold,.17*random());
  }
  for (const [cx,hue,width,shine] of [[275,light,110,.67],[58,cold,43,.51],[423,sun,22,.47]]) {
    for(let j=0;j<170;j++) {
      const x=Math.floor(cx+(random()-random())*width), y=Math.floor(H*random());
      const opacity=shine*bell((x-cx)/(.32*width))*(1-y/H)*random();
      dash(x,y,Math.floor(1+18*random()**2),hue,opacity);
    }
  }
  // Sombras proyectadas por las dos palmeras.
  const shade=col('191d54');
  for(let y=217;y<280;y++)for(let x=0;x<480;x++){
    const u=x<240?x:(480-x)*1.4,v=y-241;
    const t=(u-23)/140;
    const fold=sin((u+v*2)*.57)*3+noise(x/4,y/1.5)*2;
    const leaf1=v-12+15*t-6*t*t+fold;
    const leaf2=v-21+7*sin(Math.PI*t*1.5)+fold;
    const leaf3=v-2+18*sin(Math.PI*t)+fold;
    const leaf4=v-36+18*t+fold;
    const shadow=u<137&&abs(leaf1)<7*(1-t) || u<113&&abs(leaf2)<7*(1-t)
      || u<91&&abs(leaf3)<8*(1-t) || u<72&&abs(leaf4)<8*(1-t);
    if(shadow || u<30+fold || u+v*1.2<21)pixel(x,y,shade,.48);
  }
}
court();
const ppm=Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),Buffer.from(data)]);
execFileSync('convert',['ppm:-','-strip','-define','png:compression-level=9','beach.png'],{input:ppm});
