// La laguna • pixel art original, vista nocturna del juego Tiros al aro.
// Ejecutar node tree.mjs en un directorio con ImageMagick disponible.
import { execFileSync } from 'node:child_process';
const W=480,H=280,xm=313,ym=65;
const buf=new Uint8ClampedArray(W*H*3);
const {sin,cos,floor,round,max,min,abs,exp,sqrt,hypot}=Math;
const sat=t=>min(1,max(0,t)),lerp=(a,b,t)=>a+(b-a)*t;
let seed=87737;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rand=(a,b)=>lerp(a,b,random()),int=(a,b)=>floor(rand(a,b+1));
const pick=xs=>xs[int(0,xs.length-1)];
const sq=x=>x*x, bell=t=>exp(-t*t);
const colors={};
function rgb(s) {return typeof s==='string' ? (colors[s]??=s.match(/../g).map(c=>parseInt(c,16))) : s;}
function mix(a,b,t) {a=rgb(a);b=rgb(b);return a.map((v,i)=>lerp(v,b[i],sat(t)))}
function ramp(t,stops){
 let [u,c]=stops[0];
 for(const [v,d] of stops.slice(1)){if(t<=v)return mix(c,d,(t-u)/(v-u));u=v;c=d}
 return rgb(c);
}
function px(x,y,c,t=1){
 x=round(x);y=round(y);
 if(x<0||x>=W||y<0||y>=H||t<=0)return;
 c=rgb(c);
 let i=3*(W*y+x);
 for(let k=0;k<3;k++)buf[i+k]=lerp(buf[i+k],c[k],sat(t))
}
function strip(x,y,w,c,t=1){for(let dx=0;dx<w;dx++)px(x+dx,y,c,t)}
function oval(x,y,w,h,c,t=1){
 for(let j=-floor(h);j<=h;j++){
   const a=round(w*sqrt(1-sq(j/h)));
   strip(x-a,y+j,a*2+1,c,t)
 }
}
function glow(x,y,w,h,c,t=1){
 for(let j=-floor(h);j<=h;j++)for(let i=-floor(w);i<=w;i++)
   px(x+i,y+j,c,t*sq(max(0,1-sq(i/w)-sq(j/h))))
}
function line(x,y,ex,ey,c,t=1){
 let n=max(1,abs(round(ex-x)),abs(round(ey-y)));
 for(let i=0;i<=n;i++)px(lerp(x,ex,i/n),lerp(y,ey,i/n),c,t)
}
function hash(x,y){
 let z=Math.imul(x+120,198897451)+Math.imul(y-31,90763387);
 z=Math.imul(z^(z>>>15),0x7feb352d);
 z=Math.imul(z^(z>>>16),0x846ca68b);
 return ((z^(z>>>16))|0)/2147483648
}
function noise(x,y){
 let i=floor(x),j=floor(y);
 return lerp(lerp(hash(i,j),hash(i+1,j),x-i),lerp(hash(i,j+1),hash(i+1,j+1),x-i),y-j)
}
function grain(x,y){return .56*noise(x,y)+.27*noise(2.07*x,2.07*y)+.17*noise(4.55*x,4.55*y)+.095*noise(x*9,y*9)}
const sky=[[0,'0a0824'],[32,'131543'],[67,'233581'],[95,'375bb3'],[127,'5196d3'],[158,'8bf4ed'],[192,'ffd1cb']];
for(let y=0;y<=173;y++)for(let x=0;x<W;x++){
 const s=grain(x/31,y/8),t=y+rand(-1,1)+s*3;
 const cloud=grain(x/20,y/19);
 const a=x-316+(y-133)*-.994+s*6;
 const band=bell(a/37);
 let c=ramp(t,sky);
 c=mix(c,'955899',sat(1-x/270)*sat(y/140)*.55);
 c=mix(c,'b874fa',.48*band*sat(1-y/135)*sat(1.1*cloud+.8));
 c=mix(c,'2da9f1',.52*bell((a+14)/18)*sat(1-y/135)*sat(.5+s+cloud));
 c=mix(c,'c99cfb',.34*bell(a/23)*sat(1-y/110)*sat(cloud+.35)*random());
 c=mix(c,'aadffe',.24*bell((x-xm)/125)*bell((y-ym)/80));
 px(x,y,c);
}
for(let i=0;i<1140;i++){
 const x=i<720?int(0,W):round(183+rand(-28,28)),y=int(2,127),u=i<720?x:x+y+rand(-5,5);
 const f=sat((123-y)/44),c=pick(['c4deff','ffd7ed','c4b6ff','a8ffe8','ffffff']);
 if(i%59===13&&abs(u-xm)>34){
   glow(u,y,7,7,'88adff',.42*f);glow(u,y,4,3,'bfedff',.45*f);
   line(u,y-2,u,y+2,c,.5*f);strip(u-1,y,3,c,.68*f)
 }
 px(u,y,c,f*rand(.15,i<720 ? .94 : .72))
}
glow(xm,ym,82,72,'5fafff',.32);
glow(xm,ym,48,47,'a5e6ff',.43);
glow(xm,ym,33,33,'ffdcb8',.48);
glow(xm,ym,24,24,'ffedd3',.86);
const R=18;
for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
 const d=hypot(x,y)/R;
 if(d>1.002)continue;
 let c=mix('f9ffed','ffe3bf',y/37+.5);
 const mare=grain(x/4,y/5);
 if(mare>.2&&d<.91)c=mix(c,'e8acc2',.46);
 if(mare>.4&&d<.77)c=mix(c,'bc9ebc',.31);
 if(d>.87)c=mix(c,'fffdee',.85);
 px(xm+x,ym+y,c)
}
for(const [x,y,r] of [[-11,1,3],[-6,-6,2],[-4,-4,1],[9,5,4],[6,3,1],[8,-10,2],[-5,11,2]]){
 oval(xm+x+1,ym+y,r,r,'fffef2',.86); oval(xm+x,ym+y,r,r,'dfbdd0',.53);
 oval(xm+x,ym+y,r-1||.4,r-1||.4,'fff1cb',.65);
}
for(let k=0;k<59;k++)px(243-k,19+k*.46,'d0ffff',.85*(k/60)**2);
glow(185,46,6,5,'a2e0ff',.29);
px(185,46,'ffffff');
// Brumas altas que cruzan el halo de la luna.
for(const [cx,cy,rx,ry] of [[93,75,104,5],[46,115,140,12],[122,103,107,6],[461,49,63,6],[415,79,86,7],[365,85,75,2],[298,77,20,1],[464,124,121,6],[206,96,32,2],[365,111,48,1],[278,58,19,1]]) {
 const tint=sat((cy-28)/94);
 const dark=mix('191944','4463ac',tint);
 const edge=mix('3a4aa2','81c9ec',tint);
 for(let x=cx-rx;x<=cx+rx;x++){
    const d=(x-cx)/rx,ny=cy+grain(x/30,cy)*2;
    const n=ry*sat(1-d*d)**.68+ry*grain(x/15,cy+7)*.92;
    for(let y=round(ny-ry*2);y<=ny+ry;y++){
      const h=y-ny+grain(x/7,y/2);
      if(h>n*.33||h<-n)continue;
      const shade=h>n*.23?1:h>0 ? .7 : h>-n*.36 ? .4 : .1;
      const light=bell((x-xm)/64);
      px(x,y,mix(mix(dark,edge,shade),'b5f4ff',light*.77),.77-.4*light)
    }
 }
}
function ridge(path,k,m){
 const peaks=[];
 let i=0;
 for(let x=0;x<W;x++){
   while(path[i+1][0]<x)i++;
   const [a,h]=path[i],[b,v]=path[i+1];
   peaks.push(round(lerp(h,v,(x-a)/(b-a))+m*(grain(x/12,k)+.41*grain(x/3,k+836))))
 }
 return peaks;
}
const mountains=ridge([[0,128],[40,120],[83,134],[108,136],[134,116],[154,124],[169,114],[179,119],[198,102],[209,111],[223,123],[232,114],[247,128],[261,132],[274,126],[299,147],[314,151],[356,116],[364,124],[385,107],[398,116],[412,103],[423,106],[435,99],[464,119],[480,107]],17,5);
for(let x=0;x<W;x++)for(let y=mountains[x];y<=175;y++){
  const side=x<xm?1:-1;
  const near=bell((x-xm)/135);
  const texture=grain((x-y*.72*side)/11,y/23)+.19*noise(x/3,y/3);
  const slope=(mountains[min(x+5,W-1)]-mountains[max(0,x-5)])*side/20;
  const h=y-mountains[x],f=texture+slope*.74;
  let c=f>.42?'5c8bdd':f>.2?'4c6eb5':f>-.07?'344d99':f>-.31?'293d80':'233170';
  if((h<6+texture*10||y<117+texture*17)&&f>.04)c=f>.52?'9ee3ff':f>.26?'6099e6':'4c78c5';
  if(h===0&&slope>0)c='95daff';
  c=mix(c,'5f82c9',sat((y-124)/41)*.85);
  c=mix(c,'7ed9f1',(.25+.5*sat((y-102)/55))*near);
  px(x,y,c)
}
for(const [id,knots,depth,lit] of [
 [0,[[0,111],[40,125],[96,112],[159,134],[195,148],[211,143],[276,157],[318,157],[370,140],[410,131],[446,121],[478,122],[480,126]],'273777','5eacdc'],
 [1,[[0,135],[65,130],[137,136],[191,151],[223,155],[243,154],[285,165],[322,166],[351,158],[380,146],[406,141],[447,130],[480,118]],'1c2459','33599c'],
 [2,[[0,143],[54,137],[120,144],[182,155],[218,163],[239,168],[305,172],[345,171],[375,168],[421,150],[465,142],[480,133]],'121a43','243975']
]){
 const path=ridge(knots,48+13*id,3);
 for(let x=0;x<W;x++){
   for(let y=path[x];y<=172;y++){
     let c=mix(depth,lit,(y-path[x])/max(12,172-path[x]));
     px(x,y,mix(c,'64b5e9',(.57-.11*id)*bell((x-xm)/103)));
   }
 }
}
// Superficie de la laguna y luces quebradas a lo largo del reflejo.
for(let x=0;x<W;x++)for(let y=172;y<204;y++){
 let c=mix('4767ae','101c49',(y-172)/31);
 const path=bell((x-xm)/(15+(y-172)*.54+grain(x/15,y*3)*18));
 c=mix(c,'75bbeb',bell((x-xm)/102)*.5);
 c=mix(c,'c5f6fa',path*rand(.32,.73));
 c=mix(c,'172356',sat(noise(x/11,y*7))*.7);
 px(x,y,c)
}
for(let k=0;k<285;k++){
  const x=int(80,W),y=int(172,202);
  strip(x,y,int(2,23),pick(['8bdde6','3e83c8','121f56']),rand(.12,.47))
}
for(let k=0;k<61;k++){
 const x=xm+(random()-random())*35,y=int(172,201);
 strip(x,y,int(1,11),pick(['cef5ef','fff7cd','bdfaf8']),rand(.37,.97))
}
glow(xm,170,73,27,'a7ffeb',.22);
// El único árbol de la orilla. Cada rama se afina hacia las puntas y tiene
// una arista de luz de luna en la parte de arriba o a la derecha.
const trunk='090d24';
function limb(p,base=trunk,light='2f4d64'){
 for(let i=0;i<p.length-1;i++){
   const [x1,y1,w1]=p[i],[x2,y2,w2]=p[i+1];
   const n=round(hypot(x2-x1,y2-y1)*1.5);
   for(let j=0;j<=n;j++) {
     const t=j/n, x=lerp(x1,x2,t),y=lerp(y1,y2,t),w=lerp(w1,w2,t);
     oval(x,y,w,w,base);
     if (w>.9) {
      px(x+.68*w,y-.66*w,light,.84);
      px(x+.42*w,y-.44*w,light,.32);
     }
   }
 }
}
const silhouettes=[
 [[53,198,10],[48,181,9],[50,165,8],[61,146,7],[62,133,5],[55,123,4],[56,107,4],[44,92,3],[32,74,2],[33,51,.4]],
 [[47,186,6],[44,167,6],[44,157,5],[39,149,5],[35,137,4],[21,130,3],[8,114,2],[-13,107,1]],
 [[42,153,4],[42,144,3],[48,132,2],[49,122,1],[37,110,.6]],
 [[37,142,2],[25,138,1.6],[10,138,.9],[1,129,.3]],
 [[22,131,2],[23,122,1],[17,110,.3]],
 [[46,158,3],[37,154,2],[26,155,1],[20,150,.5],[16,150,.3]],
 [[58,152,6.5],[71,146,5.3],[81,136,5],[94,133,4],[112,130,3],[125,123,2.1],[132,123,1],[147,118,.4]],
 [[76,144,3.6],[89,137,2.6],[102,137,2.1],[116,142,1.5],[125,142,1],[134,136,.7],[148,135,.3]],
 [[112,140,1.3],[125,136,.9],[135,135,.6],[143,126,.3]],
 [[79,139,4],[83,123,3],[78,108,2],[91,92,1],[90,80,.4]],
 [[82,130,1.9],[89,126,1.4],[91,118,.9],[106,110,.5]],
 [[108,131,2],[106,122,1.5],[95,115,.6],[94,105,.3]],
 [[109,130,1.4],[125,129,.9],[133,123,.4]],
 [[117,127,2.1],[120,116,1.6],[128,108,1],[142,100,.4]],
 [[59,138,4.2],[63,117,3.5],[75,103,3],[82,91,2],[98,84,1.4],[115,71,.4]],
 [[74,105,2.4],[71,91,1.9],[68,80,1],[76,71,.4]],
 [[53,107,2],[39,100,1.4],[30,91,.5]],
 [[29,92,2],[26,79,1],[34,71,.4]],
 [[120,121,.8],[125,113,.6],[136,108,.5],[147,95,.4]],
 [[128,113,1],[143,112,.6],[158,118,.5],[168,110,.2]],
 [[51,168,3],[62,160,2],[76,157,1],[85,151,.4]],
 [[61,160,.9],[71,154,.6],[76,149,.3]]
];
// Masa posterior entre ramas, masas iluminadas arriba, mechones a contraluz.
const palettes=[
 ['0d1331','111b3d','162750','194066','21557c','3b7496'],
 ['0d1230','111d3a','152e48','16435e','185b7a','3293a2','7acdc6'],
 ['0b0d24','0e1631','10243d','17394d','154c62','286876','47999d'],
 ['090c21','0c132b','101e38','143044','194457','245f72','428798']
];
function bunch(cx,cy,rx,ry,layer) {
 const col=palettes[layer],s=int(2,800),no=(x,y)=>grain((x+s)/7,y/6);
 const lum=layer===0 ? .43 : sat((cx+59)/159+(87-cy)/176);
 for(let y=round(cy-ry*1.4);y<cy+ry*1.45;y++){
   for(let x=round(cx-rx*1.5);x<cx+rx*1.44;x++){
     const v=(x-cx)/rx,u=(y-cy)/ry,r=hypot(v,u);
     const n=no(x,y),blot=noise((x+s)/3.5,(y+s)/2.5);
     const dist=r-n*.41-blot*.055;
     if(dist+random()*.12>1.025)continue;
     const l=v*.43-u*.83,shade=n*.25+blot*.11;
     const t=dist>.89&&l>.57&&lum>.61
       ? l*.85+random()*.24
       : .15+lum*(l*.57+.08)+shade+random()*.12;
     px(x,y,col[round(sat(t)*(col.length-1))])
   }
 }
 // Mechones de follaje y hojas sueltas.
 for(let i=0;i<rx*ry*.61;i++){
   const angle=random()*Math.PI*2,r=rand(.38,1.07);
   const x=round(cx+rx*r*cos(angle)),y=round(cy+ry*r*sin(angle));
   const t=sat((cos(angle)*.41-sin(angle)*.81)*lum*(.2+random()*.62)+random()*.38-.06);
   const c=col[round(t*(col.length-1))];
   const count=int(1,5);
   for(let j=0;j<count;j++){
    const dx=int(-2,2),dy=int(-2,1);
    if(random()<.55)px(x+dx+1,y+dy,c);
    px(x+dx,y+dy,c);
   }
 }
}
for(const b of [[4,80,43,27],[30,57,35,20],[41,104,34,20],[78,83,26,23],[78,102,24,12],[116,103,31,15],[133,100,26,17],[-8,115,30,13],[143,118,12,6],[9,102,12,8],[95,115,9,6]])bunch(...b,0);
for(const b of silhouettes)limb(b);
// Vetado de la corteza.
// Sombras largas con algunas facetas por la luz de la luna.
function bark(path,c){
 for(let j=1;j<path.length;j++)line(...path[j-1],...path[j],c)
}
for(const path of [
 [[60,194],[56,173],[57,166],[60,159],[59,158],[63,154],[65,145],[64,137]],
 [[58,162],[61,156],[66,152],[73,147],[81,137],[89,135]],
 [[47,160],[43,147],[38,144],[36,137]],
 [[50,178],[47,171],[48,163],[51,157]],
 [[57,130],[54,122],[54,112]],
 [[40,148],[42,143],[46,136],[48,126]],
 [[51,178],[49,175],[49,169],[56,155],[60,143],[60,137],[62,131]],
 [[49,191],[44,181],[43,166],[45,164],[47,156],[46,148]]
])bark(path,'14243e');
for(const path of [
 [[62,198],[58,180],[57,166],[60,159],[63,155],[72,150],[81,143]],
 [[72,150],[79,144],[80,139],[85,138],[91,134]],
 [[29,155],[36,155],[40,156],[45,160],[46,169]],
 [[43,147],[41,139],[43,131]],
 [[69,142],[75,139],[79,133],[79,115]],
 [[37,134],[41,138],[43,142],[45,148],[50,154],[54,149]],
 [[38,168],[41,169],[44,182],[42,194]],
 [[95,133],[105,132],[117,126]],
 [[64,135],[64,139],[58,153],[57,158]]
])bark(path,'1a3351');
for(const path of [
 [[58,179],[57,168],[60,159],[62,157]],
 [[70,151],[75,148],[81,142],[85,139]],
 [[66,145],[67,141],[66,132]],
 [[44,149],[48,151],[50,154]],
 [[37,134],[40,137],[41,141]],
 [[92,135],[99,132],[104,132]]
])bark(path,'285570');
for(const b of [
 [8,73,32,17],[33,51,21,14],[57,40,20,12],[78,44,25,13],[90,55,25,14],[119,74,27,19],
 [123,63,14,9],[133,73,19,12],[152,86,17,12],[171,102,10,6],[152,102,16,14],[173,117,10,6],
 [160,112,16,10],[126,100,22,14],[100,84,14,11],[96,96,13,6],[54,71,29,16],
 [1,91,21,10],[8,111,22,14],[145,133,10,5],[153,129,7,5],[128,134,5,3],
 [21,147,12,6],[79,152,6,4],[26,113,10,6],[33,54,16,8]
])bunch(...b,1);
for(const b of [
 [5,61,32,17],[43,58,31,22],[73,57,29,17],[75,72,29,15],[103,68,11,7],
 [96,88,22,11],[134,88,20,11],[147,99,15,10],[159,114,11,7],[135,110,13,9],
 [113,103,21,12],[76,102,11,8],[59,93,16,13],[38,88,28,16],[25,98,21,13],
 [38,115,9,5],[36,111,12,5],[114,117,9,4],[24,120,10,7],[-3,131,10,7],
 [131,136,5,3],[95,111,9,5],[88,79,20,12],[53,76,17,9]
])bunch(...b,2);
for(const b of [
 [-2,75,21,14],[12,82,35,15],[40,101,20,13],[4,108,18,16],[28,113,13,6],[54,87,16,9],
 [23,83,11,8],[71,84,12,10],[96,91,15,10],[119,105,17,9],[140,108,9,6],[5,140,10,6],
 [141,133,8,5],[63,106,11,8],[78,113,9,3],[109,119,10,6],[91,116,6,4],[18,147,11,5]
])bunch(...b,3);
for(let j=0;j<54;j++){
 const x=int(15,172),y=int(98,157);
 if (y>140&&random()<.68)continue;
 strip(x,y,int(1,2),pick(['11385b','26607b','0e1a32']))
}
// Primer plano, pequeñas flores silvestres y pasto entre el cemento y el agua.
function meadow(knots,tone,cold,depth,tufts){
 let edge=ridge(knots,2+depth,1.62);
 for(let x=0;x<W;x++){
   const h=edge[x];
   for(let y=h;y<216;y++){
     const f=.45*bell((x-xm)/100)+.26*bell((x-122)/52);
     const t=noise(x/13,y/6)*.12+f+.31*sat(1-(y-h)/7);
     px(x,y,mix(tone,cold,t));
   }
 }
 for(let i=0;i<tufts;i++){
   const x=int(0,W-1),y=int(edge[x],edge[x]+9),h=int(3,4+depth);
   const l=.47*bell((x-xm)/104)+.31*bell((x-112)/49);
   for(let j=0;j<6;j++){
     const v=int(-2,2), t=rand(0,.32)+l+random()*.24;
     line(x,y,x+v+int(-1,2),y-int(1,h),mix(tone,cold,t));
   }
 }
 for(let i=0;i<50+depth*12;i++){
    const x=int(0,W-1),y=edge[x]+int(-3,5);
    const c=pick(['468497','9a83e1','7b82e4','a2f9fa','a6abc3']);
    px(x,y,c,.8);if(random()<.18)px(x+1,y,c,.4)
 }
}
meadow([[0,178],[68,189],[109,191],[152,195],[199,199],[268,201],[313,202],[361,199],[418,195],[463,187],[480,185]],'0a1334','245c76',2,732);
meadow([[0,191],[55,195],[99,195],[146,201],[206,206],[258,205],[313,208],[351,205],[390,202],[444,199],[480,198]],'090d24','143450',3,829);
for(const p of [
 [[52,184,8],[53,191,9],[51,201,10],[47,205,11]],
 [[50,193,6],[58,195,4],[71,201,3],[84,208,1]],
 [[43,196,5],[35,198,3],[30,202,2],[19,205,1]],
 [[44,188,3],[35,193,2],[28,197,.7]]
])limb(p);
bark([[58,179],[59,189],[64,196],[72,198]],'1f4359');
bark([[57,180],[57,190],[63,198],[68,199]],'152c46');
bark([[44,182],[44,191],[42,197],[37,202]],'102241');
bark([[50,197],[54,191],[56,182]],'102241');
meadow([[0,201],[44,208],[120,211],[230,213],[361,213],[416,210],[480,203]],'070b20','0f2540',2,815);
for(let j=0;j<94;j++){
  const x=int(0,W-1),h=int(4,15),y=int(205,214);
  if(x>111&&x<388&&random()>.35)continue;
  const t=int(-2,6);
  line(x,y,x+t,y-h,'102942');
  line(x+t,y-h,x+t+int(0,3),y-h-int(1,4),pick(['34758a','335084','5a8099','102742','397287']));
}
// Cancha de cemento. La línea de triple cruza x=180 donde pisa el jugador.
const light='b5f3fe',edge='9bb4d8',dark='080d1e';
for(let y=0;y<64;y++)for(let x=0;x<W;x++){
  const z=1+(y-30)/208,u=240+(x-240)/z,v=(y-30)/(.128*z),a=abs(v);
  const three=hypot(u-397,v),circle=hypot(u-290,v),center=hypot(u-15,v);
  const near=(r,w=3)=>abs(r)<w;
  const inside=a<210&&u<436&&u>15;
  let mark=false;
  let c=mix('152144','354879',1-y/64);
  if(!inside)c='111832';
  else {
    if(three<217)c=mix(c,'225467',.3);
    if(center<69)c='1d6371';
    if((u>=290&&a<76)||circle<58)c=mix('164457','286873',1-y/64);
    if(near(three-217,3.5)||near(center-69)||
      (near(circle-58)&&(u<290||sin(Math.atan2(v,u-290)*10)>0))||
      (u>287&&near(a-76,4))||(a<76&&near(u-290,1.5))||
      (a>=76&&a<100&&[330,350,371,412].some(t=>near(u-t,1.5)))||
      (near(three-47)&&u<=397)||(near(a-47)&&u>397))mark=true;
  }
  if((u<439&&u>13&&near(a-210,5))||(a<212&&(near(u-436,1.5)||near(u-15,1.5))))mark=true;
  if(mark)c=edge;
  if([14,30,49].includes(y)||abs((u+59)%112-56)<.55)c=mix(c,dark,.36);
  if([15,31,50].includes(y))c=mix(c,'accfea',.09);
  c=mix(c,'6495e8',bell((x-xm)/84)*(.3-.16*y/64));
  c=mix(c,light,.24*bell((x-xm)/21)*(1-y/64));
  c=mix(c,dark,.78*bell(y/4)+.46*bell((y-67)/10)+.15*sat((abs(x-260)-160)/100));
  c=mix(c,pick([dark,light]),.14*random()**4);
  px(x,y+216,c);
}
for(let i=0;i<1600;i++){
 const x=int(0,W-1),y=int(216,279),w=1+floor(16*random()**4);
 strip(x,y,w,pick(['5986aa',dark,'83ecdf']),rand(.04,.16))
}
for(let i=0;i<220;i++){
 const x=round(xm+(random()-random())*140-12),y=int(216,279);
 strip(x,y,int(1,13),light,random()*bell((x-xm)/58)*sat((280-y)/64)*.65)
}
// Sombra proyectada de las ramas sobre el suelo.
for(let y=216;y<H;y++)for(let x=0;x<178;x++){
 const edge=132-1.89*(y-215)+noise(x/17,y/3)*21;
 const n=grain((x+1.9*y)/16,y/6);
 if(edge>x||n>.16)px(x,y,'060a21',(.62-.32*sat(n))*(1-sat((x-edge)/28)));
}
const ppm=Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),Buffer.from(buf)]);
execFileSync('convert',['ppm:-','-strip','-define','png:compression-level=9','tree.png'],{input:ppm});
