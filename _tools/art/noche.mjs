// Santiago, noche de luna llena. Arte original dibujado a 960 × 450 y ampliado 2×.
// Requiere Node.js e ImageMagick. Ejecutar node noche.mjs en este directorio.
import { execFileSync } from 'node:child_process';
const W=960, H=450, data=new Uint8ClampedArray(W*H*3);
const min=Math.min,max=Math.max,round=Math.round,floor=Math.floor,abs=Math.abs,pow=Math.pow,sin=Math.sin,cos=Math.cos,sq=x=>x*x;
const clip=(t)=>min(1,max(0,t));
const lerp=(a,b,t)=>a+(b-a)*t;
let seed=14349;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rand=(a,b)=>lerp(a,b,random());
const ri=(a,b)=>floor(rand(a,b+1));
const pick=a=>a[ri(0,a.length-1)];
const palette={};
function col(s){if(typeof s!=='string')return s;return palette[s]??=s.match(/../g).map(x=>parseInt(x,16))}
function mix(a,b,t){a=col(a);b=col(b);t=clip(t);return a.map((v,i)=>lerp(v,b[i],t))}
function ramp(stops,t){let a=stops[0]; for(let j=1;j<stops.length;j++){let b=stops[j];if(t<=b[0])return mix(a[1],b[1],(t-a[0])/(b[0]-a[0]));a=b}return col(a[1])}
function at(x,y){let i=(y*W+x)*3;return [data[i],data[i+1],data[i+2]]}
function pixel(x,y,c,a=1){x=round(x);y=round(y);if(x<0||y<0||x>=W||y>=H||a<=0)return;c=col(c);let i=(y*W+x)*3;for(let k=0;k<3;k++)data[i+k]=a>=1?c[k]:lerp(data[i+k],c[k],a)}
function rect(x,y,w,h,c,a=1){x=round(x);y=round(y);c=col(c);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixel(i,j,c,a)}
function line(x,y,ex,ey,c,a=1){let n=max(1,abs(round(ex-x)),abs(round(ey-y)));for(let i=0;i<=n;i++)pixel(lerp(x,ex,i/n),lerp(y,ey,i/n),c,a)}
function poly(ps,c,a=1){let ys=ps.map(p=>p[1]);for(let y=round(min(...ys));y<=round(max(...ys));y++){let xs=[];for(let i=0;i<ps.length;i++){let [x1,y1]=ps[i],[x2,y2]=ps[(i+1)%ps.length];if((y1>y)===(y2>y))continue;xs.push(round(lerp(x1,x2,(y-y1)/(y2-y1))))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,c,a)}}
function oval(x,y,w,h,c,a=1){for(let v=-floor(h);v<=h;v++){const dx=round(w*Math.sqrt(1-sq(v/h)));rect(x-dx,y+v,dx*2+1,1,c,a)}}
function glow(x,y,w,h,c,a=1){for(let j=max(0,floor(y-h));j<min(H,y+h);j++)for(let i=max(0,floor(x-w));i<min(W,x+w);i++)pixel(i,j,c,a*sq(clip(1-sq((i-x)/w)-sq((j-y)/h))))}
function hash(x,y){let v=Math.imul(84246289,x)+Math.imul(1274827,y)|0;v=Math.imul(0x45d9f3b,v^(v>>>16));v=Math.imul(0x45d9f3b,v^(v>>>16));return (v^(v>>>16)>>>0)/2147483648}
function noise(x,y){let u=floor(x),v=floor(y);return lerp(lerp(hash(u,v),hash(u+1,v),x-u),lerp(hash(u,v+1),hash(u+1,v+1),x-u),y-v)}
function grain(x,y){return .54*noise(x,y)+.28*noise(x*2.07,y*2.07)+.14*noise(x*4.22,y*4.22)+.075*noise(x*8.36,y*8.36)}
const X=577,Y=112,S=20;
const sky=[[0,'080a22'],[34,'0b1038'],[71,'161f56'],[107,'253079'],[137,'393f9b'],[164,'5650ae'],[195,'8c58ac'],[223,'c877a2'],[251,'ae6fa2'],[300,'5d477f']];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let t=y+grain(x*.012,y*.055)*1.4+rand(-.8,.8);
 let c=ramp(sky,t);
 let light=Math.exp(-sq((x-X)/170)-sq((y-Y)/91));
 c=mix(c,'537ec0',light*.38);c=mix(c,'79abef',.44*Math.exp(-sq((x-X)/77)-sq((y-Y)/53)));
 pixel(x,y,c);
}
for(let i=0;i<165;i++){
 let x=ri(0,W),y=ri(5,123);let a=rand(.36,1)*clip((117-y)/51);
 if(i%16===1&&y<90){glow(x,y,5,5,'a191ff',.28);rect(x-1,y,3,1,'ffe0e5',.54);rect(x,y-1,1,3,'ffdefa',.54);a=.99}
 pixel(x,y,pick(['fff5ea','fdcedd','c6c7ff']),a);
}
// El cielo usa un generador aparte para conservar exactamente el trazado urbano.
const landSeed=seed;
seed=90628;
for(let i=0;i<590;i++){
 const x=ri(0,W),y=ri(0,196),f=clip((192-y)/79),col=pick(['abd5ff','7fabff','ffffff','ffc6bb','aca7ff']);
 const a=rand(.2,.92)*f;
 if(i%44===0)glow(x,y,4,4,col,.19*f);
 if(i%101===0){
  glow(x,y,7,7,'5483ff',.48*f);glow(x,y,3,3,col,.66*f);
  rect(x-1,y,3,1,'f8dafe',.73*f);rect(x,y-2,1,5,'bfbfff',.71*f);
 }
 pixel(x,y,col,a);
}
seed=landSeed;
glow(X,Y,100,88,'9ec0ff',.2);glow(X,Y,56,53,'b9caff',.39);glow(X,Y,33,34,'fff5c5',.51);
glow(X,Y,26,26,'ffedcc',.3);
for(let j=-S;j<=S;j++){
 const dx=round(Math.sqrt(S*S-j*j));
 for(let i=-dx;i<=dx;i++){
  const d=sq(i/S)+sq(j/S),v=grain(i*.28,j*.27);
  let c=mix('fffad9','ffedc0',clip(.5+.5*j/S));
  if(v<-.2&&d<.72)c=mix(c,'edc5b3',.28);
  if(d>.86)c=mix(c,'fffde2',.55);
  pixel(X+i,Y+j,c);
 }
}
for(let [x,y,size] of [[-12,-7,2],[-7,-5,4],[-6,-2,3],[0,-7,3],[6,-10,1],[9,-7,2],[10,1,4],[5,3,1],[10,7,2],[-3,12,2],[-9,9,1],[4,7,1]]){
 oval(X+x-1,Y+y+1,size,size,'fffde6',.45);
 oval(X+x,Y+y,size,size,'deaeb6',.36);
 oval(X+x-1,Y+y+1,size-1||1,size-1||1,'ffe9c6',.5);
}
function cloud(cx,cy,rx,ry,tilt=0,alpha=1){
 const band=clip((cy-90)/100),d=clip(1-abs(cx-X)/260);
 const dark=ramp([[0,'111432'],[67,'151942'],[106,'202156'],[151,'303071'],[190,'504293']],cy);
 const base=mix(dark,'5b62a4',d*.26);
 const low=ramp([[0,'222353'],[55,'282966'],[102,'373a88'],[147,'5f60bd'],[190,'917dd8']],cy);
 const edge=mix(low,'a0a2ed',.08+.21*band);
 let start=ri(-500,800);
 for(let x=round(cx-rx*1.2);x<=cx+rx*1.2;x++){
 let u=(x-cx)/rx, center=cy+u*tilt+1.4*grain(x/28,start),h=ry*(max(0,1-u*u)**.62+grain(x/(ry*3+23),start+18)*.67);
 for(let y=round(center-ry*2);y<=center+ry*1.4;y++){
 let dy=y-center;
 let texture=grain((x+start)/14,(y-x*.024)/3.1);
 let dist=h-(dy<0?-dy:dy*1.7)+texture*min(ry*.66,4);
 if(dist<0||abs(u)>1.08)continue;
 const level=(dy+ry*.85)/(ry*1.45)+texture*.16;
 let color=level>.9?edge:level>.71?low:level>.53?mix(base,low,.45):level>.28?mix(base,low,.2):base;
 if(dist<1.65&&dy>0)color=level>.75?edge:low;
 const lunar=Math.exp(-sq((x-X)/62)-sq((y-Y)/34));
 pixel(x,y,mix(color,'b1c5ff',lunar*.44),alpha*(1-.33*lunar));
 }
 }
}
for(const a of [[99,45,111,9,-3,.66],[278,79,125,12,-6,.89],[428,65,67,4,-3,.7],[521,40,48,2,-2,.56],[819,70,190,17,10,.92],[641,96,119,7,-1,.78],[527,110,51,3,-1,.73],[742,114,70,6,4,.74],[82,109,114,12,-5,.88],[346,123,79,5,-3,.86],[430,131,51,2,0,.66],[228,147,126,7,-6,.86],[849,142,130,11,6,.95],[621,136,35,2,0,.68],[541,161,28,2,0,.68],[624,174,34,2,0,.76],[541,188,55,2,-1,.78],[590,196,44,2,0,.58],[645,164,30,2,0,.71]])cloud(...a);
for(let i=0;i<110;i++){
 let x=ri(0,958),y=ri(54,199);
 if(abs(x-X)<58&&y<186)continue;
 let c=ramp([[54,'343b86'],[115,'5d68bd'],[160,'8894ed'],[197,'ae92f4']],y);
 rect(x,y,ri(2,y>139?29:14),1,c,rand(.16,.66));
}
function ridge(path,rough,jitter=0) {
 let n=0;
 const heights=[];
 for(let x=0;x<W;x++){
  while(path[n+1][0]<x)n++;
  let [a,u]=path[n],[b,v]=path[n+1];
  heights.push(round(lerp(u,v,(x-a)/(b-a))+rough*(grain((x+jitter)/9,18)+.43*grain(x/3,41))));
 }
 return heights;
}
function hills(path,rough,top,end,bot,jitter=0){
 let heights=ridge(path,rough,jitter);
 for(let x=0;x<W;x++)for(let y=heights[x];y<end;y++){
 let c=mix(top,bot,(y-heights[x])/(end-heights[x]));
 let a=clip(1-abs(x-X)/210)*.54;
 pixel(x,y,mix(c,'8881d4',a));
 }
 return heights;
}
hills([[0,145],[123,152],[205,137],[268,160],[366,134],[421,160],[479,169],[522,187],[557,211],[601,205],[654,166],[698,137],[763,162],[812,152],[890,170],[960,130]],6,'464193',261,'7c62ab',19);
const peaks=ridge([[0,167],[57,153],[74,158],[125,138],[136,148],[187,167],[225,152],[267,166],[302,161],[338,131],[349,140],[370,128],[380,136],[389,142],[413,155],[431,159],[455,173],[484,168],[509,187],[536,193],[566,213],[588,216],[610,209],[637,184],[663,174],[699,143],[711,149],[723,141],[744,163],[777,175],[814,144],[836,140],[889,171],[920,149],[960,160]],5.2,111);
for(let x=0;x<W;x++){
 const side=x<X?1:-1;
 for(let y=peaks[x];y<270;y++){
  const dy=y-peaks[x], height=y+18*grain(x*.041,y*.052);
  const wedge=x-y*side*.6+4*grain(x*.085,y*.08);
  const crest=grain(wedge/17,y/38)+.38*grain((x-side*.3*y)/6,y/11);
  const slope=(peaks[min(W-1,x+7)]-peaks[max(0,x-7)])*side*.028;
  const rock=crest+slope*.8;
  let c=rock<-.35?'1c204e':rock<-.08?'212660':rock<.14?'272d70':rock<.35?'323880':'45509e';
  if((height<167-abs(crest)*5&&rock>.08)||(dy<8+noise(x*.3,y*.33)*6&&slope>0)){
   c=rock>.47?'b1cbff':rock>.32?'829df1':rock>.18?'617dce':rock>.07?'4b5da6':'37448d';
  }
  if(dy<2&&slope>0)c='aac3fb';
  c=mix(c,'7665ba',clip((y-150)/105)*.74);
  c=mix(c,'788dcc',clip(1-abs(x-X)/175)*.67);
  pixel(x,y,c);
 }
}
hills([[0,212],[80,187],[120,201],[200,180],[251,204],[310,192],[329,207],[379,183],[404,192],[450,202],[521,221],[565,239],[633,226],[692,202],[758,184],[786,201],[857,174],[930,189],[960,192]],3.2,'2d296a',277,'7051a1',60);
hills([[0,220],[70,205],[140,221],[216,208],[274,221],[322,213],[372,224],[421,205],[480,221],[531,240],[601,248],[665,226],[716,218],[811,209],[866,223],[960,187]],2.9,'211f52',270,'503676',81);
glow(X,232,161,40,'d476a0',.31);
const windowLights=['ffab4a','ffda86','ff7843','f99461','ffdb99','ffb077','ff9e51','ffe788','ff8676'];
function block(x,y,w,h,c,scale,lights=.4){
 const r=x<X?1:-1, edge=r>0?x+w-1:x;
 const night=scale>2, dark=night?'10112d':'28215b';
 const side=round(w*rand(.14,.4)), reflected=mix(c,'555099',night?.19:.42);
 rect(x,y,w,h,c);
 rect(r>0?x+w-side:x,y,side,h,reflected);
 rect(x,y,w,1,mix(c,'8d7ad9',.44));
 rect(edge,y,1,h,'717dd2',.32);
 if(w>=7){
 const rw=ri(2,round(w*.7)),rh=ri(1,scale*1.6);
 rect(x+ri(0,w-rw),y-rh,rw,rh,c);
 if(random()<.21){let tx=x+ri(1,w-1);rect(tx,y-2*rh-3,1,2*rh+3,c);pixel(tx,y-2*rh-3,'ff583e')}
 }
 let a=rand(.42,.88);
 const style=ri(0,4);
 for(let yy=y+2;yy<y+h;yy+=scale){
 let light=random()>.88?.8:lights;
 if(style===0&&w>9)rect(x+1,yy,w-2,1,dark,.56);
 for(let xx=x+1;xx<x+w-1;xx+=scale>3?ri(2,3):2){
 if(random()>light)continue;
 rect(xx,yy,scale>2&&style<2?2:1,1,pick(windowLights),rand(a,1));
 }
 }
}
for(let layer=0;layer<5;layer++){
 const bottom=[263,280,303,326,352][layer],span=[16,29,36,51,58][layer];
 let x=-2;
 while(x<W){
 let w=ri(2+2*layer,5+4*layer);
 let y=round(bottom-rand(.42,1)*span-9*noise(x*.027,layer*7));
 let c=mix(['3f2e65','2e2258','1c194b','14173c','10102f'][layer],['654380','453476','2f285f','222156','191644'][layer],random());
 c=mix(c,'7567aa',clip(1-abs(x-X)/175)*max(.07,.6-layer*.14));
 block(x,y,w,bottom-y,c,layer>3?3:2,.24+.048*layer);
 x+=w-ri(0,round(w*.43));
 }
}
function tower(cx,top=111,base=302){
 let h=base-top;
 for(let y=top;y<=base;y++){
 let t=(y-top)/h;
 let w=round(13.5+10*(1-pow(1-t,3)));
 let x1=cx-w,x2=cx+w;
 let left=cx-round(w*.24),right=cx+round(w*.75);
 const face=mix('25225a','111233',t),shade=mix('11153c','090d25',t);
 rect(x1,y,left-x1,1,shade);
 rect(left,y,right-left,1,face);
 rect(right,y,x2-right+1,1,mix('848ce4','48468e',t));
 if((y-top)%3===1)rect(x1,y,x2-x1,1,'7375e0',.29);
 for(let x=x1+1;x<=x2-1;x++){
 let a=noise(x/2,y/28);
 if(a>.16)pixel(x,y,'8299e6',a*.58);
 if((y-top)%3===0&&random()<.31+max(0,t-.4)*.19)pixel(x,y,pick(windowLights),rand(.45,1));
 }
 for(let x=x1;x<=x2;x+=3)pixel(x,y,'171637',.66);
 rect(x1,y,1,1,'564e98');rect(left,y,1,1,'8898ee',.66);
 rect(right,y,1,1,'afcbff',.77);pixel(x2,y,'afcbff');
 }
 poly([[cx-14,top+1],[cx-11,top-7],[cx+6,top-8],[cx+14,top],[cx+14,top+9],[cx-14,top+9]],'211f4e');
 line(cx-14,top+1,cx+8,top-1,'6867a3');line(cx-3,top+7,cx+9,top-1,'c1d1ff');
 line(cx+8,top-7,cx+13,top+1,'cfdaff');
 rect(cx-11,top-5,1,9,'5e5583');rect(cx+10,top-2,1,9,'cbdcff');
 rect(cx-11,top-6,18,1,'a189b7');
 rect(cx-13,top+9,28,1,'fff3c0',.8);
 rect(cx-13,top+11,28,2,'21193f');
 for(let q of [-10,6]){glow(cx+q,top-8,4,4,'ff3462',.64);pixel(cx+q,top-8,'ffbd64')}
 glow(cx+22,192,21,57,'728aff',.17);
}
tower(460);
for(let [x,y,w] of [[288,230,32],[369,241,20],[400,220,25],[423,255,15],[478,234,21],[499,250,14],[509,215,22],[542,239,19],[589,251,17],[629,226,25],[710,206,25]]){
 block(x,y,w,324-y,pick(['171441','1c1a4a','101436','171335']),3,.35)
}
for(let layer=0;layer<3;layer++){
 let x=-5,bottom=[363,390,425][layer];
 while(x<W){
 let w=ri(7+layer*3,25+layer*4),y=bottom-ri(35,74);
 block(x,y,w,bottom-y,pick(['11112d','0f0e28','0c0c28','100d29']),ri(3,4),.34)
 x+=w-ri(0,5)
 }
}
for(let i=0;i<250;i++){let x=ri(0,W),y=ri(340,431);if(y<384&&abs(x-485)<200)continue;oval(x,y,ri(3,17),ri(4,21),'0d0c21')}
rect(0,406,960,44,'0d0c21');
for(let y=343;y<H;y++)for(let x=0;x<W;x++)pixel(x,y,'0a0a1d',clip((y-344)/107)*.91);
const ppm=Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),Buffer.from(data)]);
execFileSync('convert',['ppm:-','-sample','200%','-strip','-define','png:compression-level=9','noche.png'],{input:ppm});
