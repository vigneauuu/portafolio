// Pixel art de 32 × 32 para el portafolio. Node.js e ImageMagick.
import { execFileSync } from 'node:child_process';
const W=32,H=32;
let buffer=new Uint8ClampedArray(W*H*4);
const colors=new Map();
function color(c){if(!colors.has(c))colors.set(c,c.match(/../g).map(x=>parseInt(x,16)));return colors.get(c)}
function px(x,y,c) {
 x=Math.round(x);y=Math.round(y);
 if(x<0||x>=W||y<0||y>=H)return;
 let i=(y*W+x)*4, a=color(c);
 buffer[i]=a[0];buffer[i+1]=a[1];buffer[i+2]=a[2];buffer[i+3]=255;
}
function line(x,y,a,b,c) {
 const d=Math.max(1,Math.abs(a-x),Math.abs(b-y));
 for(let k=0;k<=d;k++)px(x+(a-x)*k/d,y+(b-y)*k/d,c);
}
function box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)}
function rr(x,y,w,h,r,c){
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let a=Math.min(i,w-i-1),b=Math.min(j,h-j-1);
 if(a+b>=r)px(x+i,y+j,c)
 }
}
function poly(ps,c){
 for(let j=0;j<H;j++){
 let hit=[];
 for(let k=0;k<ps.length;k++){
 let [x,y]=ps[k],[a,b]=ps[(k+1)%ps.length];
 if(y===b && j===y){line(x,y,a,b,c); continue}
 if((j<y)!==(j<b))hit.push(Math.round(x+(a-x)*(j-y)/(b-y)));
 }
 hit.sort((a,b)=>a-b);
 for(let k=1;k<hit.length;k+=2)line(hit[k-1],j,hit[k],j,c);
 }
 for(let k=0;k<ps.length;k++)line(...ps[k],...ps[(k+1)%ps.length],c);
}
function star(x,y,c) {box(x-1,y,3,1,c);box(x,y-1,1,3,c)}
function emit(name){
 execFileSync('convert',['-size','32x32','-depth','8','rgba:-','-strip','-define','png:compression-level=9',name+'.png'],{input:Buffer.from(buffer)});
 buffer=new Uint8ClampedArray(W*H*4);
}
const border='140e28',white='fff8de',chalk='fffcef';
function calculator(){
 rr(4,1,24,30,2,border);
 rr(5,2,22,28,2,'5e5889');rr(5,2,22,26,2,'afa9dc');
 rr(5,2,21,26,1,'e8defa');rr(6,3,19,24,1,'bab5e0');
 box(6,2,18,1,'fff3e2');box(25,4,1,22,'8b7eb1');box(7,28,17,1,'8775a8');
 box(6,26,18,1,'918bb9');box(6,3,1,21,'eae6ff');box(7,3,1,2,white);
 rr(7,4,17,9,1,'4d4166');box(8,5,15,7,'202934');box(8,6,15,5,'65c992');
 box(9,6,13,5,'a6ec9b');box(9,6,6,5,'bdf5ab');box(9,6,4,3,'d4f9b6');px(9,6,'eaffda');
 const fig=['111000111','100000001','111000010','101000010','111010010'];
 for(let y=0;y<5;y++)for(let x=0;x<9;x++)if(fig[y][x]==='1')px(12+x,y+6,'194539');
 const easy=['817ba9','eee9ff','fffaff'],dim=['40365f','585380','938cc1'],hot=['7c3156','ef6492','ffb9ac'],warm=['9e3b52','ff914e','ffdb80'];
 for(let i=0;i<4;i++){
 let x=8+4*i;
 for(let k=0;k<4;k++){
 let y=14+3*k;
 let [s,m,h]=k===0?(i===3?hot:dim):(i===3?(k===3?warm:dim):easy);
 box(x-1,y,4,3,s);box(x-1,y,3,2,m);box(x-1,y,3,1,h);
 if(i!==3&&k>0)px(x,y+1,'a097bf');
 }
 }
 box(20,14,2,1,white);box(20,23,2,1,white);box(20,25,2,1,'ffdd8e');
}
function shop(){
 const brown='662a3b';
 // back handles
 rr(12,1,12,16,3,border);rr(13,2,10,15,2,'b36348');rr(15,4,6,12,1,'131022');
 box(15,2,6,1,'ffd38b');box(13,4,1,4,'e79058');box(21,4,1,4,'d78751');
 for(let j=5;j<12;j++)for(let i=13;i<23;i++)if(buffer[(j*32+i)*4]===19)buffer[(j*32+i)*4+3]=0;
 poly([[5,9],[24,6],[27,8],[30,26],[25,30],[2,28]],border);
 poly([[6,10],[24,7],[26,9],[28,25],[24,28],[4,27]],'9e4252');
 poly([[21,8],[25,8],[26,10],[28,25],[23,28]],'df824e');
 poly([[23,10],[25,11],[25,21],[28,25],[25,26]],'aa4f41');
 // paper
 poly([[6,8],[13,4],[17,10],[20,12],[8,13]],'372541');
 poly([[7,8],[12,5],[15,10],[16,12],[8,12]],'ffc4ae');line(10,8,12,7,'fff2cc');
 poly([[14,10],[17,5],[21,7],[24,6],[23,11]],'44253d');
 poly([[15,10],[17,6],[20,8],[23,7],[22,10]],'59c4c1');line(16,9,17,7,'9bf2ce');
 // front wall
 poly([[4,9],[23,9],[25,29],[2,28]],'50243a');
 poly([[5,10],[22,10],[24,28],[3,27]],'f49a55');
 poly([[5,10],[21,10],[22,25],[4,25]],'ffbc6d');
 poly([[5,10],[18,10],[5,21]],'ffd18a');
 line(5,10,22,10,'fff0b2');line(5,11,4,24,'ffe09a');line(4,26,19,26,'e99150');
 line(4,27,23,28,'d9774a');line(22,11,23,25,'cc6a47');
 line(24,12,26,24,'ffb160');line(25,27,28,25,'fcaa65');
 // front handles
 rr(7,11,4,4,1,brown);rr(17,11,4,4,1,brown);
 for(let i=0;i<2;i++) {
  let base=i===0?'763140':'9d4c42',y=5-i;
  line(8,y+2,8,12,base);line(19,y+2,19,12,base);line(9,y+1,9,12,'ae4f3e');line(18,y+1,18,12,'ae4f3e');
  line(8,y+2,10,y,base);line(17,y,19,y+2,base);line(10,y,17,y,base);
 }
 box(10,4,8,1,'ffdf95');box(8,6,1,6,'f7ac5d');box(9,5,1,3,'ffd18f');box(17,5,1,1,'f39b58');box(18,6,1,6,'f7ac5d');
 // star seal
 const starP=[[13,15],[14,18],[18,18],[15,20],[16,24],[13,22],[10,24],[11,20],[8,18],[12,18]];
 poly(starP.map(([x,y])=>[x+1,y+1]),'d4794d');poly(starP,'fff5bf');
 box(12,19,1,2,'985139');box(14,19,1,2,'985139');
}
function shield(){
 poly([[1,6],[8,5],[15,1],[16,1],[23,5],[30,6],[29,17],[26,23],[21,28],[16,30],[15,30],[10,28],[5,23],[2,17]],border);
 poly([[2,7],[8,6],[15,2],[16,2],[23,6],[29,7],[28,17],[25,23],[20,27],[16,29],[15,29],[11,27],[6,23],[3,17]],'7b96df');
 poly([[2,7],[8,6],[15,2],[16,2],[23,6],[29,7],[28,13],[27,17],[23,22],[16,27],[15,27],[7,22],[4,17]],'c3e5ff');
 poly([[3,8],[8,7],[15,3],[16,3],[23,7],[28,8],[27,16],[24,22],[19,26],[16,28],[15,28],[12,26],[7,22],[4,16]],'294476');
 poly([[4,9],[8,8],[15,4],[16,4],[23,8],[27,9],[26,16],[23,21],[19,25],[16,27],[15,27],[12,25],[8,21],[5,16]],'3659b4');
 poly([[4,9],[8,8],[15,4],[15,26],[12,24],[8,21],[5,16]],'5483ee');
 poly([[4,9],[8,8],[15,4],[15,6],[5,14]],'5fc3ff');
 poly([[16,19],[26,12],[26,14],[16,22]],'4773db');
 line(5,10,6,16,'96d8ff');line(7,18,8,20,'96d8ff');
 line(25,16,23,20,'658ef5');line(19,24,16,26,'6492fa');
 star(5,7,white);px(8,6,white);px(3,10,white);px(20,5,white);
 // golden shackle
 for(let k=0;k<2;k++){
 let x=k===1?18:10;
 box(x,10,4,6,border);box(x+1,10,2,6,'eba446');
 box(x+1,10,1,6,'ffe98d');
 }
 box(11,8,10,3,border);box(12,7,8,3,border);box(13,6,6,2,border);
 box(12,9,8,1,'ffba41');box(12,8,8,1,'ffe57a');box(13,7,6,1,white);
 box(11,9,2,2,'ffec91');box(19,9,2,2,'f69e39');px(11,10,white);px(20,9,'fff5b5');
 // lock
 rr(8,13,16,11,1,border);rr(9,14,14,9,1,'e4773c');rr(9,14,14,8,1,'f5b43d');
 box(10,14,12,1,'fff5a1');box(9,15,1,6,'ffec8c');box(22,15,1,6,'ef8b31');box(11,22,10,1,'be5939');
 poly([[10,15],[17,15],[10,20]],'ffdc62');px(10,15,white);px(11,15,white);px(10,16,white);
 rr(14,16,4,4,1,'522e44');box(15,18,2,3,'3a2144');box(15,21,2,1,'ffed83');
}
function rabbit(){
 const edge='461a35',shade='c64c34',carrot='ff762c',high='ffa448',cream='fff2c8';
 // ears
 poly([[5,3],[6,1],[9,1],[12,4],[15,10],[16,14],[8,16],[5,8]],edge);
 poly([[6,3],[7,2],[9,2],[11,4],[14,10],[14,13],[9,14],[6,8]],high);
 poly([[7,4],[9,4],[11,7],[12,12],[9,11]],'ee6360');line(8,5,10,9,'ffada0');line(7,3,8,3,cream);
 poly([[17,12],[18,5],[21,1],[24,1],[26,3],[26,6],[22,15]],edge);
 poly([[18,13],[19,6],[21,3],[22,2],[24,2],[25,3],[25,6],[21,14]],carrot);
 poly([[18,12],[19,6],[21,3],[22,2],[24,2],[25,3],[24,4],[21,5],[20,10]],high);
 poly([[19,12],[21,6],[23,4],[24,4],[24,6],[21,12]],'ea5360');line(20,9,23,5,'ffada0');box(22,2,2,1,cream);
 // face
 rr(5,10,22,15,5,edge);rr(4,13,24,11,4,edge);
 rr(6,11,20,13,4,shade);rr(5,14,22,9,3,shade);
 rr(6,11,19,12,4,carrot);rr(5,14,21,8,3,carrot);
 poly([[6,17],[7,14],[10,11],[20,11],[13,14],[10,15]],high);
 box(13,9,6,2,carrot);box(16,8,2,2,edge);box(17,9,2,1,carrot);box(14,9,2,1,edge);box(12,10,5,2,high);
 box(9,12,2,1,cream);px(8,13,cream);
 rr(10,17,12,6,2,cream);rr(13,16,6,6,2,cream);
 for(let x of [10,19]){
  box(x,14,3,4,'482138');box(x+1,14,1,1,white);box(x,17,3,1,'311528');box(x,18,3,1,high);
 }
 box(7,17,3,2,'f75c55');box(22,17,3,2,'f75c55');
 box(15,17,2,1,'853044');box(15,18,2,1,'fff2c8');
 box(14,19,4,1,'fff2c8');box(13,18,1,1,'893e44');box(18,18,1,1,'893e44');box(14,19,4,1,'893e44');
 // envelope
 rr(4,20,24,11,1,border);box(5,21,22,9,'a7aee9');box(5,22,21,7,'ede3fa');
 line(5,29,14,24,'8e94d2');line(26,29,17,24,'8e94d2');
 poly([[5,21],[26,21],[16,28],[15,28]],'8c80c6');
 poly([[5,21],[26,21],[16,27],[15,27]],white);
 // heart
 box(13,24,2,2,'ff4a70');box(16,24,2,2,'ff4a70');box(13,25,5,1,'ff4a70');box(14,26,3,1,'e3325b');px(15,27,'c32f5c');
 for(let x of [3,23]){
  rr(x-1,21,8,6,2,edge);rr(x,21,6,5,1,shade);rr(x,21,6,4,1,high);
  rr(x+1,21,4,4,1,cream);px(x+2,24,'e6b27e');px(x+4,24,'e6b27e');
 }
}
calculator();emit('notas');shop();emit('tienda');shield();emit('ssh');rabbit();emit('rabbitmq');
