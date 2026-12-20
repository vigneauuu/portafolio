import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js?v=7d9147df2bcc';
import { sunsetMaterial } from './shade.js?v=2c94ef45c208';

// The LCD reads the same global scores as the full study in data.js.
export function makeRouter(T) {
  const group = new T.Group();
  const cream = new T.Color(0xe7d7bd);
  const upper = new T.Color(0xffefd2);
  const charcoal = new T.Color(0x2e2839);
  const plastic = new T.Color(0x49405a);
  const dark = new T.Color(0x130f21);
  const coral = new T.Color(0xf46745);
  const mint = new T.MeshBasicMaterial({color:0x72ffe1});
  function place(geometry,material,x,y,z) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  }

  // Bake the shell, ports and aerials into one draw. Keep the original
  // bevel normals and linear colours, and leave the LEDs and screens live.
  const xyz = [], normals = [], colors = [];
  function solid(geometry,color,x,y,z) {
    const {position,normal} = geometry.attributes;
    for (let i=0;i<position.count;i++) {
      xyz.push(position.getX(i)+x,position.getY(i)+y,position.getZ(i)+z);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(color.r,color.g,color.b);
    }
  }
  function box(x,y,z,w,h,d,color,r=0,tilt=0) {
    const geometry = r ? new RoundedBoxGeometry(w,h,d,r>.08?2:1,r) : new T.BoxGeometry(w,h,d).toNonIndexed();
    if (tilt) geometry.rotateX(tilt);
    solid(geometry,color,x,y,z);
  }
  function repeat(x,y,z,w,h,d,color,count,step) {
    const shape = new T.BoxGeometry(w,h,d).toNonIndexed();
    for (let i=0;i<count;i++) solid(shape,color,x+step[0]*i,y+step[1]*i,z+step[2]*i);
  }

  // Layered plastic shell.
  box(0,.255,0,4.05,.34,2.17,charcoal,.14);
  box(0,.45,0,4.24,.33,2.26,cream,.11);
  box(0,.675,0,4.18,.23,2.21,charcoal,.08);
  box(0,1.05,0,4.25,.77,2.28,cream,.145);
  box(0,1.425,0,4.02,.07,2.04,upper,.035);
  box(0,1,.99,3.92,.87,.41,plastic,.085);
  box(0,1,1.17,3.76,.75,.09,charcoal,.04);
  box(-.59,1,1.224,2.38,.65,.045,dark,.02);
  for (const side of [-1,1]) {
    for (const z of [-.8,.8]) box(side*1.7,.089,z,.45,.155,.39,dark,.05);
    repeat(side*2.127,1.055,-.86,.008,.4,.045,charcoal,17,[0,0,.095]);
    repeat(side*2.125,.445,-.84,.01,.045,.07,plastic,9,[0,0,.185]);
    repeat(side*1.476,1.463,-.735,.58,.007,.05,plastic,13,[0,0,.113]);
    // Two hinged aerials, each leaning outwards from the rear.
    const x=side*1.65;
    box(x,1.5,-.78,.38,.22,.49,charcoal,.055);
    const rod=(ry,height,r1,r2,color)=>{
      const shape=new T.CylinderGeometry(r1,r2,height,10).toNonIndexed();
      shape.translate(0,ry,0).rotateZ(-side*.17).rotateX(-.15);
      solid(shape,color,x,1.57,-.78);
    };
    rod(.13,.26,.147,.147,plastic);
    rod(.29,.07,.126,.126,coral);
    rod(1.04,1.45,.068,.112,charcoal);
    rod(1.77,.055,.068,.068,cream);
    rod(1.835,.085,.06,.068,coral);
  }
  repeat(-1.65,.43,1.132,.29,.038,.014,plastic,11,[.33,0,0]);
  // Sockets, cable ports and the rear power connection.
  box(0,.988,-1.14,3.56,.55,.036,plastic,.015);
  for(let i=0;i<5;i++){
    const x=-1.35+i*.51;
    box(x,1,-1.192,.45,.38,.1,i===4?coral:cream,.03);
    box(x,1,-1.246,.36,.265,.014,dark);
    repeat(x-.125,.933,-1.257,.021,.08,.01,cream,7,[.041,0,0]);
  }
  solid(new T.CylinderGeometry(.165,.165,.12,12).toNonIndexed().rotateX(Math.PI/2),dark,1.35,1,-1.2);
  solid(new T.CylinderGeometry(.04,.04,.12,8).toNonIndexed().rotateX(Math.PI/2),cream,1.35,1,-1.22);
  box(1.535,.99,1.243,.34,.48,.12,dark,.05);
  box(1.535,1,1.318,.25,.36,.1,coral,.035,.2);
  const leds=[];
  const lamp = new T.BoxGeometry(.29,.048,.015);
  for (let i=0;i<3;i++) {
    const y=1.19-i*.185;
    box(.96,y,1.217,.41,.113,.065,dark,.032);
    leds.push(place(lamp,mint,.95,y,1.255));
  }
  const shell = new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  shell.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  group.add(new T.Mesh(shell,sunsetMaterial(T,{specular:0x2b2438,shininess:22})));

  function screen(w,h,width,height,x,y,z) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    const plane=place(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}),x,y,z);
    plane.renderOrder = -1;
    return {ctx:canvas.getContext('2d'),texture,plane};
  }
  const label=screen(560,272,1.73,.84,-.02,1.466,.1);
  label.plane.rotation.x=-Math.PI/2;
  const c=label.ctx;
  c.fillStyle='#382c40';c.fillRect(0,0,560,272);
  c.fillStyle='#ff865e';c.fillRect(0,0,24,272);
  c.fillStyle='#ffe9cf';c.font='bold 90px monospace';c.fillText('pdns-lab',58,133);
  c.font='bold 39px monospace';c.fillText('MV   /   UDP   2026',56,215);
  const lcd=screen(830,204,2.22,.54,-.59,1,1.252);
  group.userData.score = row => {
    const ctx=lcd.ctx;
    ctx.fillStyle='#0a232c';ctx.fillRect(0,0,830,204);
    ctx.font='bold 68px monospace';ctx.fillStyle='#90ffe2';
    ctx.fillText(row?.name || 'pdns-lab',24,85,780);
    ctx.font='bold 73px monospace';ctx.fillStyle='#fbffca';
    ctx.fillText(row ? row.trust.toFixed(1).replace('.',',')+' / 100' : 'DNS • VPN',24,176);
    for(let i=0;i<10;i++){
      ctx.fillStyle=i<Math.round((row?.trust ?? 0)/10)?'#6effcc':'#284750';
      ctx.fillRect(541+i*26,128,19,47);
    }
    for (let y=0;y<204;y+=5){
      ctx.fillStyle='rgba(5,35,42,.24)';ctx.fillRect(0,y,830,1);
    }
    lcd.texture.needsUpdate=true;
  };
  group.userData.tick=time=>{
    leds[0].visible=Math.sin(time*8)>.12;
    leds[1].visible=Math.sin(time*4)>-.8;
  };
  return group;
}
