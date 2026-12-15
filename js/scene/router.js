import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js?v=7d9147df2bcc';

// The LCD reads the same global scores as the full study in data.js.
export function makeRouter(T) {
  const group = new T.Group();
  const materials = new Map();
  function matte(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color,roughness:.59}));
    return materials.get(color);
  }
  const cream = matte(0xe7d7bd);
  const upper = matte(0xffefd2);
  const charcoal = matte(0x2e2839);
  const plastic = matte(0x49405a);
  const dark = matte(0x130f21);
  const coral = matte(0xf46745);
  const mint = new T.MeshBasicMaterial({color:0x72ffe1});
  function place(geometry,material,x,y,z) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  }
  function box(x,y,z,w,h,d,material,r=0) {
    return place(r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),material,x,y,z);
  }
  function repeat(x,y,z,w,h,d,mat,count,step) {
    const pieces = new T.InstancedMesh(new T.BoxGeometry(w,h,d),mat,count);
    const transform = new T.Matrix4();
    for (let i = 0; i < count; i++) pieces.setMatrixAt(i,transform.makeTranslation(x+step[0]*i,y+step[1]*i,z+step[2]*i));
    group.add(pieces);
    return pieces;
  }

  // Layered plastic shell. Vents are instanced to avoid a draw call per slot.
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
    const aerial = new T.Group();
    aerial.position.set(x,1.57,-.78);
    group.add(aerial);
    const rod=(ry,height,r1,r2,mat)=>{
      const part=new T.Mesh(new T.CylinderGeometry(r1,r2,height,16),mat);
      part.position.y=ry;
      aerial.add(part);
    };
    rod(.13,.26,.147,.147,plastic);
    rod(.29,.07,.126,.126,coral);
    rod(1.04,1.45,.068,.112,charcoal);
    rod(1.77,.055,.068,.068,cream);
    rod(1.835,.085,.06,.068,coral);
    aerial.rotation.z=-side*.17;
    aerial.rotation.x=-.15;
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
  place(new T.CylinderGeometry(.165,.165,.12,18),dark,1.35,1,-1.2).rotation.x=Math.PI/2;
  place(new T.CylinderGeometry(.04,.04,.12,12),cream,1.35,1,-1.22).rotation.x=Math.PI/2;
  box(1.535,.99,1.243,.34,.48,.12,dark,.05);
  box(1.535,1,1.318,.25,.36,.1,coral,.035).rotation.x=.2;
  const leds=[];
  for (let i=0;i<3;i++) {
    const y=1.19-i*.185;
    box(.96,y,1.217,.41,.113,.065,dark,.032);
    leds.push(box(.95,y,1.255,.29,.048,.015,mint));
  }

  function screen(w,h,width,height,x,y,z) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    const plane=place(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}),x,y,z);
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
