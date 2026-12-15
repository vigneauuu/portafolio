// Arena MV, arte original para la vista lateral de 480 × 280.
// Ejecutar node arena.mjs con ImageMagick instalado.
import { execFileSync } from 'node:child_process';

const W=480,H=280,D=new Uint8ClampedArray(W*H*3);
const {abs,round,min,max,floor,sin,exp,hypot}=Math;
const sq=n=>n*n,clip=n=>min(1,max(0,n)),bell=t=>exp(-t*t);
let seed=25;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const pick=a=>a[floor(rnd()*a.length)], ri=(a,b)=>a+floor(rnd()*(b-a+1));
const colors={};
const rgb=c=>typeof c==='string'?colors[c]??=c.match(/../g).map(v=>parseInt(v,16)):c;
const mix=(a,b,t)=>rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*clip(t));
function pt(x,y,c,a=1) {
  x=round(x); y=round(y);
  if(x<0||x>=W||y<0||y>=H||a<=0)return;
  const i=(y*W+x)*3;
  c=rgb(c);
  for(let j=0;j<3;j++)D[i+j]+=(c[j]-D[i+j])*a;
}
function box(x,y,w,h,c,a) {
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)pt(i+x,j+y,c,a);
}
function line(x,y,u,v,c,a) {
  const n=max(1,abs(round(x-u)),abs(round(y-v)));
  for(let i=0;i<=n;i++)pt(x+(u-x)*i/n,y+(v-y)*i/n,c,a);
}
function glow(x,y,w,h,c,a) {
  for(let i=-w;i<=w;i++)for(let j=-h;j<=h;j++)
    pt(x+i,y+j,c,a*sq(clip(1-sq(i/w)-sq(j/h))));
}
const dark='070a24', navy='111843', aqua='67eeff', gold='ffd77f', ice='effcff';
const curve=x=>sq((x-240)/240);
const emblem=['10001010001','11011010001','11111010001','10101001010','10001001010','10001000100'];
const star=['000010000','000111000','111111111','011111110','001111100','001111100','011000110'];
function badge(shape,x,y,scale,paint,opacity=1) {
  shape.forEach((row,j)=>[...row].forEach((b,i)=>{
    if(b==='1')box(x+i*scale,y+j*scale,scale,scale,paint(i),opacity);
  }));
}
function arc(y,r,h,c,alpha=1){
  for(let x=0;x<W;x++)box(x,y-r*curve(x),1,h,c,alpha);
}

// Vigas radiales, pasarelas y costillas del techo.
for(let y=0;y<216;y++)box(0,y,W,1,mix(dark,'284594',bell((y-98)/52)*.8));
for(let x=-410;x<900;x+=16){
  const u=240+(x-240)*.33;
  line(x,0,u,101,'121947');
  if((x+410)%80===0){
    for(let k=0;k<10;k++)line(x+k,0,u+k*.55,101,dark);
    line(x-1,0,u,101,'28346b');
    line(x+7,0,u+4,101,'1c2655');
  }
}
for(const [y,d,h] of [[23,18,5],[57,24,10],[84,21,8],[98,17,5]]) {
  arc(y,d,2,dark);
  arc(y+2,d,1,'3b4b87');
  for(let x=-10;x<W;x+=h*2){
    const a=y-d*curve(x),b=y-d*curve(x+h),e=y-d*curve(x+2*h);
    line(x,a+1,x+h,b+h,dark);
    line(x+h,b+h,x+2*h,e+1,dark);
    line(x+h,b+3,x+h,b+h,dark);
  }
  arc(y+h,d,3,dark);
  arc(y+h+3,d,1,'3a58a1');
}
for(const x of [13,115,169,311,365,467]){
  box(x,2,1,98,dark);
  for(let i=0;i<5;i++)box(x-4,70-curve(x)*19+i*5,9-i,4,'080b24');
}
for(let x=0;x<W;x+=7){
  const y=71-24*curve(x);
  box(x,y,4,1,'99c9ff',.63);
  if(rnd()<.2)glow(x,y,13,8,'507dff',.72);
}

// Gradas curvadas, con pasillos y espectadores que crecen al acercarse.
function stands(y,r,rows,size,aisles,brightness){
  arc(y,r,rows*(size+1)+3,'0c1035');
  for(let j=0;j<rows;j++) {
    const base=y+size+j*(size+1);
    for(const center of aisles){
      const x=center+(240-center)*.014*j;
      box(x-size,base-r*curve(x)-size/2,2*size+1,size+1,'151f4d');
      box(x-size,base-r*curve(x),2*size+1,1,'536dd3',.7);
      pt(x-size,base-r*curve(x),aqua,.8);
    }
    for(let i=ri(-size,0);i<W;i+=size+1){
      if(aisles.some(x=>abs(x+(240-x)*.014*j-i)<1.7*size))continue;
      const x=i+ri(-1,1),h=max(1,round(.52*size)),yp=base-r*curve(x)+ri(-1,1);
      const shirt=pick(['445ffc','b16935','3754c1','2f59cf','2977ce','a14096','5441b4','44bbc8','dea369','a5b5e7','49489b']);
      const a=brightness*(rnd()*.72+.23);
      box(x-size/2,yp-1,size+1,size+3,dark);
      if(rnd()<.09) continue;
      box(x-size/2,yp+1,size,size+1,shirt,a);
      box(x-size/2,yp+1,size,1,'82c5ff',a*.7);
      box(x-h/2,yp-h-1,h,h+2,'0a0926');
      box(x-h/2,yp-h,h,h,pick(['de935c','bc7b7c','f2b986','e3b299']),a);
      pt(x-h/2,yp-h+1,'ffe6c6',a*.7);
      if(size>=4&&rnd()<.33){
        const side=pick([-1,1]);
        const ax=x+side*size/2;
        line(ax,yp+2,ax+side*2,yp-size-1,'dc8d91',a);
        box(ax+side*2,yp-size-2,1,2,'ffc6a2',a);
      }
    }
  }
}
stands(95,18,8,2,[28,103,192,288,377,452],.48);
stands(134,12,7,3,[18,105,193,287,375,462],.66);
stands(170,6,5,5,[52,157,323,428],.79);

// Cinturones LED. Iluminación en los extremos, sombra en el centro.
for(const [y,r] of [[119,15],[159,8]]) {
  arc(y-2,r,17,dark);
  arc(y-2,r,1,'3655a7');
  arc(y,r,10,'16275c');
  arc(y,r,1,'75caff',.8);
  arc(y+9,r,1,'4569e1');
  for(let x=0;x<W;x++){
    const off=abs(240-x),k=floor(off/65),ty=y-r*curve(x);
    for(let j=0;j<8;j++) {
      const v=(off+abs(3.5-j)+k*2)%65;
      const a=off<92?.47:.77;
      if(v<10||v>59)pt(x,ty+j+1,'1e60c2',a);
      if(v>13&&v<32&&v%6<3)pt(x,ty+j+1,k%2?gold:aqua,a*.82);
      if(v>=36&&v<58)pt(x,ty+j+1,v<42?'6453fa':'404ade',a);
      if(x%2&&j%2)pt(x,ty+j+1,'0e153d',.55);
    }
  }
  arc(y+11,r,1,'3b55c1');
  for(let x=6;x<W;x+=14){
    const b=y-r*curve(x)+13;
    box(x,b,4,1,'75b8ff',.8);
    glow(x,b,10,8,'427cff',.47);
  }
}

// Lienzos y banderas. El color de la luz cambia entre las tribunas.
for (const [x,y,tint] of [[8,125,'6a30ed'],[164,143,'3943d4'],[250,99,'443299'],[375,164,'bf3c9e'],[476,149,'313ecd']])
  glow(x,y,96,90,tint,.24);
function flag(x,y,d,col,scale) {
  const dx=3*d;
  line(x+1,y,x+dx+1,y-scale,dark);
  line(x,y,x+dx,y-scale,'9087bc');
  for(let i=1;i<.85*scale;i++){
    const u=i/scale,k=y-scale+round(scale*.095*sin(u*8));
    const h=round(scale*.41),cx=x+dx+d*i;
    box(cx,k,1,h,dark);
    box(cx,k,1,h-1,mix(col,navy,.43-.36*sin(u*8)));
    if (i%6<2)box(cx,k,1,h-1,ice,.14);
    if(i>=2&&i<7)pt(cx,k+round(abs(i-4)*.8)+1,gold,.92);
    pt(cx,k,ice,.27);
  }
}
for(const args of [[17,148,1,'5e77f5',13],[121,151,1,'8d91ff',14],[285,149,-1,'be6aa3',12],
    [365,150,-1,'a05fdb',12],[438,147,1,'6d5aff',15],[25,188,-1,'dd5099',20],[82,187,-1,'5766d6',18],
    [169,185,1,'5463d2',16],[307,190,-1,'4369eb',19],[390,186,1,'db7381',18],[468,190,-1,'4977ee',16]])flag(...args);
for(const [x,y,hue] of [[46,140,'4949ae'],[227,147,'a17541'],[328,140,'7442aa'],[114,179,'6e57c0'],[336,180,'693bc0']]){
  box(x,y,14,7,dark);
  box(x+1,y+1,12,5,hue);
  box(x+1,y+1,12,1,'afb8ff',.63);
  for(let i=0;i<3;i++)line(x+3+i*3,y+4,x+4+i*3,y+2,ice,.72);
}
// Túnel del vestuario y mesa de anotación.
box(214,166,52,40,'0a0c23');
box(217,168,46,3,'5d70cf');
box(217,171,3,26,'31428e');
box(260,171,3,26,'31428e');
box(221,171,38,2,'1e3288');
box(222,173,36,22,'151b45');
box(226,176,28,18,dark);
box(231,181,18,13,'202969');
box(231,181,18,2,'68d7ff');
for(let x=0;x<W;x+=32){
  const base=197-3*curve(x);
  box(x,base+1,29,10,'070923');
  box(x+3,base-2,23,5,'171943');
  for(let i=0;i<2;i++){
    const u=x+6+i*12;
    box(u,base-6,6,8,dark);
    box(u,base-3,5,4,'2a3973');
    box(u,base-5,4,3,'d59383',.7);
    box(u-3,base-1,7,3,'080b2d');
    box(u-3,base-1,7,1,'5ea6d2');
  }
}
box(0,199,W,17,dark);
box(0,199,W,1,'615ba0');
for(let x=0;x<W;x+=96) {
  const c=x%192===0?'7768ff':'4b73e9';
  const panel=x%192===0?'261f61':'132656';
  box(x,201,95,11,panel);
  for(let i=0;i<10;i++)for(const d of [-1,1]){
    const u=x+47+d*(16+i*3);
    line(u,201,u-5,211,c,i<3?.9:.27);
    if (i===1)line(u+1,201,u-4,211,c,.9);
  }
  if(x%192===0) {
    badge(star,x+43,203,1,()=>gold,.79);
    box(x+36,206,6,1,c);
    box(x+53,206,6,1,c);
  } else {
    badge(emblem,x+42,204,1,i=>i>=6?gold:ice,.84);
  }
  box(x+1,212,93,1,c,.7);
}

// Banderines de los campeonatos, emblema MV en la cercha central.
function banner(x,y,w,h,hue,large) {
  const r=w/2;
  for(let i=-r;i<=r;i++) {
    const n=h-round(abs(i)*.42);
    box(x+i,y,1,n,dark);
    if(abs(i)<=r-1)box(x+i,y+1,1,n-3,hue);
    if(abs(i)<=r-3)box(x+i,y+3,1,n-8,mix(hue,dark,.65));
    if(abs(i)<=r-2)pt(x+i,y+n-5,gold,.69);
  }
  box(x-r-1,y,w+3,2,'373e77');
  box(x-r-1,y,w+3,1,'93a9db');
  if(large) {
    badge(emblem,x-11,y+9,2,i=>i>=6?gold:ice);
    for(let i=0;i<2;i++)box(x-4+i*6,y+25,3,2,gold);
  } else {
    badge(star,x-4,y+7,1,()=>gold,.9);
  }
}
for(let i=0;i<2;i++)for(const s of [-1,1]){
  const x=240+s*(42+i*26);
  box(x,0,1,33,dark);
  banner(x,27-i*3,18,28-i*2,i===0?'d58b53':'4463d1',false);
}
for(const x of [222,258])box(x,0,2,22,dark);
banner(240,22,46,41,'405edd',true);

// Haces de luz en la neblina sobre el público.
for(const x of [65,415,131,349]) {
  const side=x<240?1:-1,large=x<100||x>380;
  const y=large?38:50;
  for(let j=y;j<216;j++) {
    const t=j-y;
    const half=(large?14:6)+t*(large?.27:.16);
    const c=x+side*t*(large?.51:.74);
    for(let i=round(c-half);i<=c+half;i++) {
      const k=(i-c)/half;
      const a=(large?.38:.19)*sq(clip(1-t/270))*(.3+.7*bell(k))*(1+.25*sin(k*16));
      pt(i,j,large?'76d2ff':'c4a3ff',a);
    }
  }
  glow(x,y,large?92:48,large?91:56,'376fff',.56);
  glow(x,y,large?56:32,large?47:24,'50cdff',.48);
  const cols=large?7:4;
  for(let u=0;u<cols;u++)for(let v=0;v<2;v++){
    const dx=6*(u-(cols-1)/2);
    const a=x+dx-2,b=y+dx*side*.145+v*5;
    box(a-1,b-1,6,5,'1b469e');
    box(a,b,5,4,'8ee2ff');
    box(a+1,b,3,3,ice);
    glow(a+2,b+2,9,9,'b4f8ff',.42);
  }
  glow(x,y+5,large?70:40,5,'91fbff',.43);
  const fx=x+side*(large?-11:5),fy=y+(large?2:5);
  line(fx-24,fy,fx+24,fy,'ddfcff',.27);
  line(fx,fy-10,fx,fy+10,'adfcff',.44);
  glow(fx,fy,19,19,'d1faff',.52);
  glow(fx,fy,4,6,ice,.91);
}
for(let i=0;i<140;i++) {
  const x=ri(0,479),y=ri(38,195);
  if(y<92&&rnd()<.7)continue;
  pt(x,y,'b9eaff',.18+.58*rnd());
}
for(let y=0;y<41;y++)box(0,y,W,1,'060421',.83*sq(1-y/41));

// Parqué de arce. Las tablas en fuga comparten la proyección de la cancha exterior.
const oak={};
for(let j=0;j<64;j++)for(let x=0;x<W;x++){
  const z=1+(j-30)/208,u=240+(x-240)/z,v=(j-30)/(.128*z),a=abs(v);
  const triple=hypot(u-397,v),circle=hypot(u-290,v),center=hypot(u-15,v);
  const mark=(r,w=3)=>abs(r)<w;
  const inside=a<210&&u<436&&u>15;
  const row=floor((v+400)/23), t=(u+130+row*79)%123;
  const tone=oak[row*100+floor((u+130+row*79)/123)]??=rnd();
  let c=mix('bc6447','f1ad64',.22+.67*tone-.18*j/64);
  if (!inside){
    c=mix('122049','323fa3',1-j/64);
    if (mark(a-229,7)||mark(u-461,5)) c=gold;
  } else {
    if(triple<217)c=mix(c,'ffc880',.26);
    if(center<69)c='333a9a';
    if(circle<58||(u>=290&&a<76))c='213ba9';
    if(mark(triple-217,3.5)||mark(center-69)||mark(circle-58)&&u<290||
        (u>287&&mark(a-76,4))||(a>76&&a<96&&[330,351,372,413].some(i=>mark(u-i,1.5)))) c='341e42';
    if(mark(circle-58)&&u>=290&&sin(Math.atan2(v,u-290)*10)>0||
        mark(triple-47)&&u<=397||mark(a-47)&&u>397)c='fff1c0';
  }
  if((u<439&&u>13&&mark(a-210,5))||(a<212&&(mark(u-436,1.5)||mark(u-15,1.5))))c=gold;
  if((v+400)%23<4||t<1)c=mix(c,dark,.16);
  if(t>=1&&t<2)c=mix(c,'ffdb95',.16);
  c=mix(c,dark,.44*bell(j/8)+.44*curve(x)+.38*bell((j-64)/11));
  pt(x,216+j,c);
}
for(const [x,w,alpha,c] of [[59,36,.57,'bafaff'],[135,24,.39,ice],[242,17,.31,gold],[347,28,.42,ice],[412,34,.65,'a5eaff']]){
  for(let j=0;j<64;j++){
    const f=alpha*(1-j/100);
    const u=x+ri(-3,3);
    for(let i=-w;i<=w;i++)pt(i+u,216+j,c,f*bell(i/(w*.6))*.59);
    for(let i=0;i<4;i++)box(u+ri(-w/2,w/2),216+j,ri(1,10),1,c,rnd()*f);
  }
}
for(let i=0;i<1260;i++)box(ri(0,479),ri(217,279),ri(1,10),1,rnd()<.6?ice:dark,.095*rnd());

const ppm=Buffer.concat([Buffer.from('P6\n480 280\n255\n'),Buffer.from(D)]);
execFileSync('convert',['ppm:-','-strip','-define','png:compression-level=9','+dither','-colors','256','PNG8:arena.png'],{input:ppm});
