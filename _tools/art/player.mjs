import {execFileSync} from 'node:child_process'
const W=320,H=88,data = Buffer.alloc(W*H*4)
const C=Object.fromEntries(Object.entries({
  k:'161129',ko:'100e24',v:'362042',vv:'643051',
  hr:'241932',hh:'493051',hl:'80506a',hx:'fa9a69',
  s0:'5b2540',s1:'913a45',s2:'c95644',s3:'ea7b4e',s4:'ffad65',s5:'ffe09b',
  j0:'7a213e',j1:'b32942',j2:'e73e3e',j3:'ff683e',j4:'ff994f',j5:'ffdc89',
  p0:'241b40',p1:'322952',p2:'494070',p3:'685681',p4:'ae7191',
  w0:'847494',w1:'c7adbc',w2:'f9e1d4',w3:'fffbdc',
}).map(([k,h])=>[k,Buffer.from(h+'ff','hex')]))
let frame=0,ox=0,oy=0
const pt=(c,x,y)=>{
  x+=ox;y+=oy
  if(x>=0&&x<64&&y>=0&&y<H) C[c].copy(data,(W*y+frame*64+x)*4)
}
function ln(c,x,y,h,j){
  const n=Math.max(Math.abs(h-x),Math.abs(j-y))
  if(!n)return pt(c,x,y)
  for(let i=0;i<=n;i++)pt(c,Math.round(x+(h-x)*i/n),Math.round(y+(j-y)*i/n))
}
function l(c,...a){for(let i=2;i<a.length;i+=2)ln(c,...a.slice(i-2,i+2))}
function p(c,...a){
  const ys=a.filter((_,i)=>i%2)
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const xs=[]
    for(let i=0;i<a.length;i+=2){
      const [x1,y1,x2,y2]=[a[i],a[i+1],a[(i+2)%a.length],a[(i+3)%a.length]]
      if((y1<=y&&y2>y)||(y1>y&&y2<=y))xs.push(x1+(x2-x1)*(y-y1)/(y2-y1))
    }
    xs.sort((a,b)=>a-b)
    for(let i=0;i<xs.length;i+=2)for(let x=Math.ceil(xs[i]);x<=xs[i+1];x++)pt(c,x,y)
  }
  l(c,...a,a[0],a[1])
}
const at=(x,y,f)=>{ox+=x;oy+=y;f();ox-=x;oy-=y}
function box(c,x,y,w,h){for(let i=0;i<h;i++)ln(c,x,y+i,x+w-1,y+i)}
function toe(x,jump,far){
 at(x,87,()=>{
  // Dynamically roll the heel off the ground.
  const h=jump?3:0
  p('ko',-4,-6-h,-1,-5-h,2,-6-h,7,-3,9,-3,10,-1,9,0,1,0,-5,-h,-5,-3-h)
  p('w0',-4,-5-h,0,-4-h,2,-5-h,6,-2,9,-2,9,-1,1,-1,-4,-1-h)
  l('j1',-4,-2-h,0,-2-h,3,-1,8,-1)
  p(far?'w1':'w2',-3,-5-h,-2,-4-h,2,-4-h,5,-2,1,-2,-3,-2-h)
  l('w3',2,-4-h,5,-2,8,-2)
  l('j2',0,-3-h,2,-3)
  l('p1',2,-5-h,0,-4-h);pt('p1',3,-3-h)
  pt('j3',-3,-4-h);pt('w3',-2,-4-h)
 })
}
function shins(kx,ky,ax,jump,far){
 const ay=82-(jump?3:0),d=ax-kx
 const mid=Math.round((ax+kx)/2)
 p('k',kx-4,ky-3,kx+3,ky-4,kx+4,ky,kx+3,ky+3,ax+2,ay,ax-3,ay,mid-4,ky+6,kx-3,ky+3)
 p('s0',kx-3,ky-2,kx+2,ky-3,kx+3,ky,kx+2,ky+3,ax+1,ay,ax-2,ay,mid-3,ky+6,kx-2,ky+3)
 p(far?'s1':'s2',kx-1,ky-2,kx+2,ky-2,kx+3,ky,kx+1,ky+3,ax,ay-2,mid-1,ky+5,kx,ky+2)
 l(far?'s2':'s3',kx+1,ky-2,kx+2,ky,kx+1,ky+2)
 l(far?'s3':'s4',kx+3,ky,kx+2,ky+2,ax+1,ay-4)
 pt('s5',kx+3,ky-1)
 const top=ay-6,tx=Math.round(ax-6*d/(ay-ky))
 p('ko',tx-3,top,tx+2,top+1,ax+2,ay,ax-3,ay)
 p('w0',tx-2,top+1,tx+1,top+2,ax+1,ay,ax-2,ay)
 l(far?'w1':'w3',tx+1,top+2,ax+1,ay)
 l(far?'w0':'w2',tx,top+2,ax,ay-1)
 l('j1',tx-2,top+2,tx+1,top+3)
 toe(ax,jump,far)
}
function shorts(hx,hy,k1,y1,k2,y2){
  // far knee, thigh
  p('k',hx+1,hy-1,hx+7,hy-1,k2+2,y2-5,k2+4,y2-2,k2+3,y2,k2-3,y2+1,k2-5,y2-2,hx-1,hy+9)
  p('s0',hx+3,hy+2,hx+7,hy+1,k2+1,y2-5,k2+3,y2-1,k2,y2+1,k2-4,y2-2)
  p('s1',k2-5,y2-5,k2+1,y2-5,k2+3,y2,k2,y2,k2-2,y2-2)
  l('s3',k2,y2-5,k2+3,y2-1)
  p('ko',hx-3,hy-1,hx+6,hy-2,hx+7,hy+1,k2+1,y2-6,k2+1,y2-4,k2-7,y2,hx+1,hy+9,hx-4,hy+7)
  p('p0',hx-2,hy,hx+6,hy,k2,y2-5,k2-7,y2,hx-2,hy+6)
  p('p1',hx+3,hy,hx+6,hy,k2,y2-5,k2-5,y2-4,hx+1,hy+1)
  l('p3',hx+6,hy,k2,y2-5)
  l('j2',k2,y2-5,k2-7,y2-1)
  l('w1',k2-1,y2-6,k2-7,y2-3)
  // near
  p('k',hx-7,hy,hx+4,hy,k1+4,y1-3,k1+4,y1-1,k1+2,y1+1,k1-3,y1,k1-4,y1-4)
  p('s1',hx-5,hy+1,hx+2,hy+1,k1+3,y1-3,k1+3,y1,k1+1,y1+2,k1-2,y1,k1-3,y1-4)
  p('s2',k1-1,y1-4,k1+3,y1-4,k1+3,y1,k1,y1+1)
  l('s4',k1+3,y1-3,k1+3,y1-1)
  p('ko',hx-7,hy-2,hx+3,hy-1,hx+5,hy+2,k1+5,y1-5,k1+5,y1-3,k1-7,y1-1,k1-7,y1-4,hx-8,hy+3)
  p('p1',hx-6,hy-1,hx+2,hy,hx+4,hy+2,k1+4,y1-4,k1-6,y1-2,k1-6,y1-4,hx-7,hy+4)
  p('p0',hx-6,hy,hx-1,hy+1,hx-4,hy+2,hx-5,hy+6,hx-2,hy+3,k1-4,y1-4,k1-6,y1-3,hx-7,hy+4)
  p('p2',hx+1,hy+1,hx+3,hy+2,k1+3,y1-5,k1,y1-5,hx-3,hy+5)
  l('p3',hx+2,hy+2,k1+2,y1-6)
  l('j3',hx+3,hy+1,k1+4,y1-4,k1-6,y1-2)
  if(hy!==58)l('ko',k1+5,y1-4,k1+5,y1-2,k1+3,y1-2)
  l('w2',hx+2,hy+1,k1+3,y1-5,k1-5,y1-3)
  l('j1',hx-6,hy+1,hx-7,hy+4,k1-6,y1-2)
  pt('j5',k1+4,y1-4)
}
function torso(hx,hy,sx,sy) {
 const a=hx,b=hy,x=sx,y=sy
 p('k',x-4,y-2,x+2,y-2,x+6,y,x+7,y+5,x+5,y+12,a+6,b-3,a+7,b,a-7,b+1,a-8,b-2,a-7,b-5,x-8,y+10,x-8,y+3)
 p('j1',x-4,y-1,x+2,y-1,x+5,y+1,x+6,y+5,x+4,y+12,a+5,b-3,a+6,b-1,a-6,b,a-7,b-2,a-6,b-5,x-7,y+10,x-7,y+3)
 p('j2',x-3,y-1,x+1,y-1,x+5,y+1,x+5,y+7,a+4,b-4,a+5,b-2,a-4,b-1,a-2,b-6,x-6,y+8,x-6,y+2)
 p('j3',x-2,y,x+3,y,x+4,y+7,a+3,b-6,a-1,b-4,a+1,b-10,x-3,y+5)
 p('j0',x-7,y+5,x-5,y+10,a-5,b-5,a,b-4,a-6,b-3,a-7,b-1,a-6,b-5)
 p('j1',a-4,b-2,a+3,b-6,a+1,b-2)
 l('j4',x-6,y+2,x-3,y,x+2,y,x+5,y+2,x+6,y+5,x+5,y+7)
 l('w3',x-4,y,x-2,y+1,x+3,y+1,x+4,y)
 l('j5',x+6,y+5,x+4,y+11,a+5,b-4,a+4,b-3)
 l('j0',a-5,b-1,a+5,b-2)
 l('j4',a-1,b-1,a+4,b-1)
 l('p1',a-6,b,a+5,b);l('p3',a,b,a+5,b)
 // retro number 7
 at(x-5,y+6,()=>{
  box('j0',0,0,6,3); l('j0',5,2,2,8,1,8,3,3)
  box('w1',0,0,5,2);box('w3',0,0,5,1)
  l('w2',3,1,1,6,1,7);l('w3',4,1,2,6,2,7)
  pt('w3',0,1)
 })
}
function head(x,y,up){
 at(x,y,()=>{
  p('k',-6,4,-4,1,-1,-1,5,0,7,3,7,7,8,9,7,10,7,12,6,14,2,14,1,16,-1,16,-6,14,-4,11)
  p('s0',-4,8,4,7,3,12,1,15,-1,15,-5,14,-3,11)
  p('s1',-2,10,1,11,1,15,-1,15)
  p('s2',-2,5,5,4,6,7,7,9,6,10,6,12,5,13,2,13,-1,10)
  p('s3',1,6,5,5,6,7,7,9,5,10,6,12,4,12,2,9)
  l('s4',6,7,7,9,6,9);l('s5',5,13,6,12)
  l('k',4,11,6,11)
  l('s1',1,11,3,13,5,13);pt('s4',3,9)
  box('w3',4,7,2,2);box('k',5,7,1,2)
  if(up){pt('w3',5,8);ln('k',3,6,6,6)}
  else ln('k',3,6,6,7)
  pt('s4',6,6)
  // hair
  p('ko',-6,9,-7,7,-7,4,-6,3,-6,1,-4,1,-3,-1,0,-1,1,-2,4,-1,5,0,6,0,7,2,6,4,1,5,0,9,-2,11,-5,11)
  p('hr',-5,9,-6,5,-5,2,-3,2,-2,0,2,-1,5,1,6,2,1,4,-1,8,-2,9)
  l('hh',-5,3,-4,2,-3,2,-2,1,1,1,3,0,5,1)
  pt('hl',3,0);pt('hl',-4,2);pt('hx',5,1);pt('hx',6,2)
  l('hh',-6,6,-5,8,-4,8)
  box('s1',-2,7,2,3);l('s3',-2,7,-1,7,0,8);pt('s4',-1,9)
  // headband
  p('k',-7,4,6,3,7,5,-6,7,-7,6)
  l('w1',-6,5,-2,5,2,4,6,4)
  l('w2',-6,6,-2,6,2,5,6,5)
  l('w3',1,4,6,4);l('w0',-6,6,-4,6);pt('j3',3,5)
  // knot
  p('k',-6,5,-9,6,-11,5,-10,8,-8,9,-6,7)
  l('w1',-7,6,-9,7,-10,6);l('w0',-7,7,-8,8)
 })
}
function arm(x,y,u,v,w,h,far){
 // hand-painted gradients on discretized capsules
 const brush=(x,y,r,c)=>{
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(Math.hypot(i,j)<=r)pt(c,x+i,y+j)
 }
 function segment(x0,y0,r0,x1,y1,r1,inc,c,dx=0,dy=0){
   const n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0))
   for(let i=0;i<=n;i++){
    const t=i/n
    brush(Math.round(x0+(x1-x0)*t)+dx,Math.round(y0+(y1-y0)*t)+dy,Math.max(0,r0+(r1-r0)*t+inc),c)
   }
 }
 const shoulder=far?3.5:4.35
 for(const [inc,c,dx,dy] of [[0,'ko',0,0],[-1,'s0',0,0],[-1.7,far?'s1':'s2',1,-1],[-2.5,far?'s2':'s3',1,-1]]){
   segment(x,y,shoulder,u,v,3.25,inc,c,dx,dy)
   segment(u,v,3.25,w,h,2.3,inc,c,dx,dy)
 }
 if(!far){
   l('s4',x-1,y-2,x+1,y-3,x+2,y-2)
   pt('s4',x+1,y-2)
   l('s3',x+1,y-1,x+2,y)
   pt('s5',x+1,y-3)
   l('s1',x-2,y,x-2,y+1,x,y+3)
   pt('s3',u+1,v);pt('s4',u+2,v-1)
   l('s4',Math.round(u*.75+w*.25)+1,Math.round(v*.75+h*.25)-1,w+1,h-1)
   pt('s5',w+1,h-1)
 }
}
function hand(x,y,type,far){
 at(x,y,()=>{
   if(type==='follow'&&far){
    p('k',-2,1,-3,-1,-3,-5,-1,-3,2,-7,4,-7,4,-5,6,-5,6,-3,2,1)
    p('s1',-1,0,-2,-3,0,-2,3,-6,3,-4,5,-4,1,0)
    l('s3',-2,-3,-1,-2,0,-3,2,-6);l('s2',2,-3,4,-4)
    l('w0',-2,0,1,2);l('w2',-1,-1,2,1)
   } else if(type==='rest'){
    p('k',-1,-2,1,-4,3,-5,3,-2,8,-3,7,0,4,2,-1,2)
    p('s2',-1,-1,2,-4,2,-1,7,-2,5,0,2,1,-1,1)
    l('s4',-1,-1,2,-3);l('s4',2,-1,6,-2)
    l('s3',2,0,5,0)
    l('w0',-3,-1,-2,2);l('w3',-2,-2,-1,1)
   } else if(type==='shoot'){
    p('k',-2,0,-1,-4,2,-6,3,-5,2,-3,7,-3,8,-2,5,0,2,1,0,1)
    p('s2',-1,0,0,-3,2,-5,1,-2,6,-2,3,0)
    l('s4',0,-3,2,-5);l('s4',1,-2,6,-2)
    l('s3',0,-2,1,-1,4,-1)
    l('w1',-1,2,2,2);l('w3',-1,1,2,1)
   } else if(type==='follow'){
    p('k',-2,1,-2,-1,0,-3,3,-3,6,-1,5,4,3,4,3,1,1,0,1,3)
    p('s2',-1,1,-1,-1,0,-2,3,-2,5,-1,4,3,4,0,1,-1)
    l('s4',0,-2,3,-2,5,-1,5,1)
    l('w0',-2,2,1,2);l('w3',-2,1,1,1)
   }else{
    p('k',-2,1,-3,-3,-1,-5,2,-4,3,-2,2,1)
    p('s2',-1,0,-2,-3,-1,-4,2,-3,1,0)
    l('s4',-1,-4,2,-3,2,-2);l('s1',-2,-2,0,-2)
    l('w0',-1,2,1,2);l('w3',-1,1,1,1)
   }
 })
}
const poses=[
  [22,51,24,31,28,16,18,66,34,65,[28,35,31,48,40,49],[30,34,39,45,46,42]],
  [18,58,25,38,30,23,24,70,38,68,[29,42,35,53,40,46],[31,42,41,48,46,39]],
  [23,47,23,28,25,13,18,64,31,63,[27,32,34,23,35,12],[29,31,40,23,46,12]],
  [23,49,24,29,26,14,18,65,32,64,[28,33,36,22,39,11],[30,32,42,27,49,20]],
  [23,50,23,31,25,16,17,66,30,65,[18,34,7,25,9,13],[29,34,40,27,39,15]]
]
for(frame=0;frame<5;frame++){
 const [hx,hy,sx,sy,x,y,k,a,m,b,near,far]=poses[frame],j=frame===2||frame===3
 shins(m,b,34,j,true)
 shins(k,a,14,j,false)
 shorts(hx,hy,k,a,m,b)
 arm(...far,true);hand(far[4],far[5],frame===4?'fist':frame<2?'rest':frame===2?'shoot':'follow',true)
 torso(hx,hy,sx,sy)
 head(x,y,frame>=2)
 arm(...near,false);hand(near[4],near[5],frame===4?'fist':frame<2?'rest':frame===2?'shoot':'follow',false)
}
function save(name){
 execFileSync('convert',['-size',W+'x'+H,'-depth','8','rgba:-','-strip','-define','png:compression-level=9','PNG32:'+name+'.png'],{input:data})
}
save('player')
