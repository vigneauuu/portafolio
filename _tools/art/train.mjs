// Tren de Santiago al atardecer. Dibujo original a escala 1:1, sin suavizado.
// Requiere node e ImageMagick; ejecutar node train.mjs.
import {execFileSync} from "node:child_process";
const W=652,H=44;
const buf = new Uint8ClampedArray(W*H*4);
const palette = new Map();
function color(c) {
  if(typeof c!=='string') return c;
  if(!palette.has(c)) palette.set(c,c.match(/../g).map(x=>parseInt(x,16)));
  return palette.get(c);
}
let seed=9399;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const r=(n,m)=>n+Math.floor(rand()*(m-n+1));
const pick=xs=>xs[r(0,xs.length-1)];
function mix(a,b,t) { a=color(a);b=color(b); return a.map((v,i)=>v+(b[i]-v)*t); }
let dx=0, mirrored=false;
function dot(x,y,c,a=1) {
 x=dx+(mirrored?-x:x);
 if(x<0||x>=W||y<0||y>=H || !a)return;
 const i=(y*W+x)*4;
 const dest=buf[i+3]/255;
 const alpha=a+(1-a)*dest;
 c=color(c);
 for(let k=0;k<3;k++)buf[i+k]=(c[k]*a+buf[i+k]*dest*(1-a))/alpha;
 buf[i+3]=alpha*255;
}
function rect(x,y,w,h,c,a=1){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c,a)}
function line(x,y,X,Y,c,a=1){let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)dot(Math.round(x+(X-x)*i/n), Math.round(y+(Y-y)*i/n), c,a)}
function glow(x,y,w,h,c,a) {for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++){const f=Math.max(0,1-(i*i/w/w+j*j/h/h));if(f>0)dot(x+i,y+j,c,f*f*a)}}
const ink='131127', seam='302541';
const sun='ffa887', shine='ffdbab';
function shell(x,w) {
 const colors=['2c2143','e28a8c','b9748e','79567b','a08ea7','546eac','315ea6','37467e','151527','211c37','23203c','23203c','23203c','23203c','23203c','23203c','23203c','23203c','23203c','23203c','23203c','211d38','312845','735477','e59596','eac0af','d4b0ac','c7a5ad','a795af','2a6cac','295ea2','284f99','282d6d','241d3b','433259','251c3b','18142c','110f23'];
 colors.forEach((c,i)=>rect(x,i+2,w,1,c));
}
function wheels(x) {
 rect(x-4,36,31,6,ink);rect(x,41,23,2,'0d0c21');
 for(let nx of [x+1,x+20]){
  rect(nx-2,37,6,7,'110f23');rect(nx-3,38,8,5,'0e0c1f');
  rect(nx-2,38,6,1,'4b3454');rect(nx-3,39,1,2,'382441');rect(nx-1,39,4,3,'3b2d4b');
  rect(nx,39,2,1,'91617b');dot(nx-1,41,'71495b');
 }
 rect(x+6,38,11,3,'3d2e4d');rect(x+7,39,9,1,'211930');
 rect(x+8,38,7,1,'7a4e66');
}
function passenger(cx,bottom,h,light) {
 const y=bottom-h+1;
 const c=pick(['362339','4b2943','502943','633548','6b3949']);
 const hair=pick([0,0,0,1,2]);
 const left=rand()<0.5;
 rect(cx-1,y,3,4,c);dot(cx+(left?-2:2),y+2,c);
 rect(cx-1+(left?1:-1),y+3,2,2,c);
 if(hair===1)rect(cx+(left?1:-2),y+1,2,5,c);
 if(hair===2)rect(cx-1,y-1,3,2,c);
 rect(cx-2,y+4,5,h-4,c);rect(cx-3,y+5,7,h-5,c);
 dot(cx-1,y,light,0.38);dot(cx-2,y+4,light,0.35);
 if(h>8&&rand()<0.3)line(cx-2,y+6,cx-4,y-1,c);
}
function glass(x,y,w,h,qty=0) {
 const base=pick(['ffb67d','ffad79','ffa773','ffca8d','ffb373']);
 const top=mix(base,'fff6be',0.65);
 rect(x-1,y-1,w+2,h+2,'17162e');
 rect(x,y,w,h,base);
 rect(x+1,y,w-2,1,top);
 rect(x,y+2,w,1,'d47068',0.5);
 rect(x,y+h-4,w,4,'9d4a55',0.54);
 rect(x,y+h-1,w,1,'9f4857',0.42);
 for(let i=5;i<w-3;i+=9){
  rect(x+i,y+1,1,h-1,'ad4954',0.45);
  rect(x+i+1,y+1,1,h-1,top,0.22);
  if(rand()<.48)rect(x+i+2,y+3,3,2,'c15353',.56);
 }
 if(w>15)for(let z=0;z<qty;z++)passenger(x+4+Math.round(z*(w-8)/Math.max(1,qty-1))+r(-1,1),y+h-1,r(6,h-1),base);
 else if(qty>0)passenger(x+Math.floor(w/2),y+h-1,r(6,h-1),base);
 for(let i=0;i<2;i++)line(x+i+Math.floor(w*.58),y,x+i+Math.floor(w*.58)-Math.min(4,Math.floor(w*.58)),y+h-1,'fff4e6',.15);
 if(w>16){rect(x+Math.floor(w/2),y,1,h,'5b3547',.88);rect(x+Math.floor(w/2)+1,y,1,h,'e67669',.55)}
 for(let i of [0,w-1])for(let j of [0,h-1])dot(x+i,y+j,'38213b');
}
function door(x) {
 rect(x-1,10,22,26,'1f1933');
 rect(x+1,9,18,1,'211832');rect(x+2,8,16,1,'a68aa1');
 for(let n of [0,10]){
  let u=x+n;
  rect(u,10,10,25,'324985');rect(u+1,10,8,23,'4d6ca2');
  rect(u,10,1,25,'9291aa');rect(u+9,10,1,25,'252341');rect(u+1,10,8,1,'a38ea9');
  rect(u+1,11,8,15,'25203a');
  glass(u+2,12,6,12,rand()<.48?1:0);
  rect(u+1,26,8,1,'f1b4a2');
  rect(u+1,27,8,4,'b099a6');
  rect(u+1,31,8,1,'225591');
  rect(u+1,32,8,2,'294f8e');
  dot(u+5,29,'dd8d91');
 }
 rect(x,35,20,1,'916986');
 rect(x,36,20,1,'28213b');
 rect(x+2,37,16,1,'94647b');
}
function diamonds(x,y) {
 rect(x-1,y,11,5,'e2344b');rect(x,y-1,9,7,'e2344b');
 for(let a of [0,3,6]){
  rect(x+a+1,y,1,5,'ffe3bc');rect(x+a,y+1,3,3,'ffe3bc');
 }
}
function ac(x,n) {
 rect(x,1,n,3,'583f63');rect(x+2,0,n-4,1,'f69589');
 rect(x+1,1,n-2,1,'93607c');
 for(let k=3;k<n-3;k+=3){rect(x+k,1,1,2,'372742');dot(x+k+1,2,'7c4a62')}
 rect(x+2,3,n-4,1,'48314b');
}
function body(total) {
 rect(7,37,180,4,'1a142a');
 for(let i=38;i<158;){
  let w=r(10,28);
  rect(i,38,w,4,'292039');rect(i+1,38,w-1,1,'59415c');
  rect(i+1,40,w-3,1,'15122c'); i+=w+4;
 }
 shell(0,196);
 wheels(11);wheels(161);
 for(let k of [15,80,148])ac(k,r(27,36));
 for(let i=2;i<194;i+=8) {
  if(rand()>.25)rect(i,4,r(2,6),1,shine,rand()*.6);
  rect(i,9,r(2,6),1,'14142a',.58);
  if(rand()>.75)rect(i,31,1,4,seam,.32);
  if(rand()>.5)dot(i,33,'9488b5',.53);
 }
 for(let x of [9,62,115,168])door(x);
 for(let x of [32,85,138]){
  glass(x,12,27,12,r(2,4));
  rect(x,25,27,1,'171326');
  rect(x,26,27,1,'ffbc99');
  rect(x,30,27,1,'d096a3');
  rect(x,31,27,1,'395eab');
  if(rand()>.3)rect(x+3,9,19,1,'bb7680');
 }
 diamonds(93,26);
 for(let i of [0,192]){
  rect(i,6,4,31,'221c34',.2);rect(i+1,5,1,32,'e1a39e',.38);rect(i+2,6,1,31,'37273d',.44);
 }
 rect(39,27,11,3,ink);for(let j=40;j<50;j++)if(rand()<.6)dot(j,28,'f19773');
 for(let x of [7,60,113,166]){
  rect(x,10,2,1,'ff7766');dot(x+1,10,'ffb67e');
 }
}
function joint() {
 rect(-1,6,7,32,'19142a');
 rect(0,5,5,1,'884e67');
 for(let i of [0,2,4]){
  rect(i,7,1,29,'5c3f5c');
  rect(i,18,1,14,'2e213a');
 }
 rect(0,38,5,1,'392744');
}
function cab(head) {
 for(let j=2;j<39;j++){
  const x=j<6?19-(j-2)*2:j<25?13-Math.floor((j-6)*.58):j<34?2:3+Math.floor((j-34)*.7);
  const fill=j<=4?'e28d8c':j<=9?'687498':j<=25?'211a33':j<=30?'d7a4a4':j<=34?'314777':'241c37';
  rect(x,j,27-x,1,fill);
  dot(x,j,j<32?'ffb296':'94526b');
 }
 rect(19,2,8,1,'342540');rect(19,3,8,1,sun);
 line(13,7,3,25,'d38186');line(14,7,4,25,'49315c');
 line(14,8,6,23,'211b33');line(16,8,15,24,'413356');
 for(let y=11;y<24;y++){
  const nx=15-Math.floor((y-11)*.54);
  rect(nx,y,17-nx,1,'513954');dot(nx+1,y,'cb727a');
  rect(nx+2,y,15-nx,1,'59466d',.62);
 }
 rect(18,6,1,29,'423150');rect(19,6,8,1,'a696aa');
 rect(20,9,7,26,'211c35');rect(21,10,5,24,'6d729b');
 glass(21,12,5,12,0);
 rect(21,26,5,5,'c6a4ad');rect(21,32,5,3,'354c80');
 rect(10,27,7,3,'d54355');rect(11,28,5,1,'f8d5b6');
 rect(2,32,8,2,'151329');rect(5,36,22,2,'16122b');
 rect(0,35,6,2,'0e0c1e');rect(5,35,4,1,'5a435d');
 if(head) {
  glow(3,28,12,8,'ff9834',.7);rect(2,27,4,2,'fffaab');rect(2,27,3,1,'fffdec');
  dot(2,28,'fff9de');
 }else{
  glow(3,28,11,7,'ff3b38',.72);rect(2,27,4,2,'ff463f');rect(2,27,2,1,'ffb58c');
 }
}
for(let i=0;i<3;i++){
 dx=27+i*201;body(i);
 if(i<2){dx+=196;joint();}
}
dx=0; cab(true);dx=W-1;mirrored=true;cab(false);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let i=(y*W+x)*4;
 if(!buf[i+3])continue;
 const light=Math.pow(Math.cos((x-300)*.011),4)*.08;
 let c=buf.slice(i,i+3);
 c=mix(c,'251739',.095);
 c=mix(c,'f98889',Math.max(0,1-y/9)*light);
 let d=0;
 for(let k=0;k<3;k++)buf[i+k]=c[k]+d;
}
execFileSync('convert',['-size',W+'x'+H,'-depth','8','rgba:-','-strip','-define','png:compression-level=9','metro.png'],{input:Buffer.from(buf)});
