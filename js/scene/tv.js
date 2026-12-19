import { sunsetMaterial } from './shade.js?v=2c94ef45c208';

// Orsay. Profile sweeps form the bezel, pedestal and buttons. Each set of
// rigid parts shares one vertex-coloured mesh to keep the draw count small.
export function makeTV(T) {
  const tv = new T.Group();
  const remote = new T.Group();
  tv.userData.remote = remote;
  tv.add(remote);
  const tau = Math.PI * 2;
  const rgb = new Map();
  function colour(hex) {
    if (!rgb.has(hex)) {
      rgb.set(hex, [16, 8, 0].map(i => {
        const c = ((hex >> i) & 255) / 255;
        return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      }));
    }
    return rgb.get(hex);
  }

  function batch(group, specular, shine) {
    const xyz = [], colors = [];
    function tri(a, b, c, color) {
      xyz.push(...a, ...b, ...c);
      const col = colour(color);
      colors.push(...col, ...col, ...col);
    }
    // Each ring is [width, height, corner radius, depth, edge colour].
    function shape(cx, cy, cz, rings, axis = 'z', caps = true, resolution = 3) {
      function orient(x, y, z) {
        if (axis === 'y') return [cx + x, cy + z, cz - y];
        if (axis === 'x') return [cx + z, cy + y, cz - x];
        return [cx + x, cy + y, cz + z];
      }
      let last;
      rings.forEach(([w, h, radius, depth, color], j) => {
        const pts = [];
        const rx = Math.min(w / 2, radius);
        const ry = Math.min(h / 2, radius);
        for (let corner = 0; corner < 4; corner++) {
          const x0 = (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - rx);
          const y0 = (corner < 2 ? 1 : -1) * (h / 2 - ry);
          for (let k = 0; k <= resolution; k++) {
            const theta = tau * (corner + k / resolution) / 4;
            pts.push(orient(x0 + Math.cos(theta) * rx, y0 + Math.sin(theta) * ry, depth));
          }
        }
        for (let i = 0; i < pts.length; i++) {
          const next = (i + 1) % pts.length;
          if (last) {
            tri(last[i], last[next], pts[next], color);
            tri(last[i], pts[next], pts[i], color);
          }
          if (caps && !j) tri(orient(0,0,depth), pts[next], pts[i], color);
          if (caps && j === rings.length - 1) tri(orient(0,0,depth), pts[i], pts[next], color);
        }
        last = pts;
      });
    }
    function pad(x, y, z, w, h, d, c, axis = 'z', radius = 0.02, segments = 1) {
      shape(x,y,z,[[w,h,radius,0,c],[w,h,radius,d,c]],axis,true,segments);
    }
    function finish() {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(xyz,3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const mat = sunsetMaterial(T, { specular, shininess:shine });
      const block = new T.Mesh(geo, mat);
      group.add(block);
    }
    return { shape, pad, finish };
  }

  function panel(group,x,y,z,w,h,material,axis = 'z') {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h), material);
    mesh.position.set(x,y,z);
    if (axis === 'y') mesh.rotation.x = -Math.PI / 2;
    if (axis === '-z') mesh.rotation.y = Math.PI;
    group.add(mesh);
    return mesh;
  }
  function print(group,x,y,z,w,h,width,height,paint,axis) {
    const scale = Math.max(width, height) > 1024 ? 0.5 : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const g = canvas.getContext('2d');
    if (scale !== 1) g.scale(scale, scale);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    paint(g);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.generateMipmaps = false;
    map.minFilter = T.LinearFilter;
    const ink = new T.MeshBasicMaterial({ map, transparent:true, depthWrite:false, toneMapped:false });
    return panel(group,x,y,z,w,h,ink,axis);
  }

  const casing = batch(tv,0x493d5c,38);
  const trim = batch(tv,0x988ba3,64);
  const dark = batch(tv,0x1d1826,23);
  const y = 1.625;
  // Ventilated rear housing and two narrow injection-moulding seams.
  casing.shape(0,y,0,[
    [3.32,1.96,.16,-.295,0x242133], [3.58,2.16,.16,-.256,0x302d42],
    [3.81,2.30,.14,-.148,0x282333], [4.17,2.5,.09,-.112,0x302b3b],
    [4.31,2.58,.10,-.058,0x373346], [4.325,2.596,.09,.018,0x242332]
  ]);
  dark.pad(0,y,.018,4.317,2.586,.015,0x0e0b16,'z',.091,4);
  // Thin chrome lip, glossy graphite surround and shadow gap into the display.
  trim.shape(0,y,0,[
    [4.32,2.59,.096,.03,0x514960],
    [4.35,2.62,.11,.046,0x8d7888], [4.35,2.62,.11,.085,0x564d67],
    [4.34,2.61,.105,.094,0xaa888d],[4.32,2.59,.10,.098,0x57445c]
  ],'z',false,6);
  casing.shape(0,y,0,[
    [4.322,2.592,.10,.096,0x32293b],[4.29,2.56,.082,.126,0x393346],
    [4.26,2.53,.064,.132,0x59485b]
  ],'z',false,6);
  // The asymmetric lower bezel is taller to accommodate the speakers.
  const sy = 1.677;
  dark.pad(0,y,.099,4.262,2.535,.032,0x1d1929,'z',.063,6);
  trim.shape(0,sy,0,[
    [4.124,2.36,.045,.1314,0x251f31],[4.097,2.333,.032,.145,0x52445c],
    [4.05,2.286,.021,.145,0x100e19],[4.02,2.256,.015,.138,0x715265]
  ],'z',false,4);
  const screen = new T.MeshBasicMaterial({color:0x0c0715,toneMapped:false});
  panel(tv,0,sy,.136,4.026,4.026*9/16,screen);
  tv.userData.setScreen = texture => {
    if (texture) texture.colorSpace = T.SRGBColorSpace;
    screen.map = texture || null;
    screen.color.setHex(texture ? 0xffffff : 0x0c0715);
    screen.needsUpdate = true;
  };
  print(tv,0,sy,.137,4.022,2.261,512,288,g => {
    const gradient = g.createLinearGradient(0,0,470,380);
    gradient.addColorStop(0,'rgba(255,215,209,.16)');
    gradient.addColorStop(.35,'rgba(209,173,255,.045)');
    gradient.addColorStop(.351,'rgba(234,222,255,.006)');
    gradient.addColorStop(.81,'rgba(234,222,255,.018)');
    gradient.addColorStop(1,'rgba(207,146,231,.09)');
    g.fillStyle = gradient;
    g.fillRect(0,0,512,288);
  });
  casing.pad(0,.449,.131,4.19,.135,.004,0x292335,'z',.028);
  print(tv,0,.449,.136,4.136,.137,2048,68,g => {
    g.fillStyle = '#090811';
    for (let s of [-1,1]) {
      for(let row=0;row<5;row++) {
        for(let i=0;i<96;i++) {
          g.fillRect(1024+s*(219+i*7+row%2*3),17+row*8,4,5);
        }
      }
    }
    g.font = 'bold 40px Arial, sans-serif';
    g.fillStyle='#dbd2df';
    g.fillText('S A M S U N G',1024,36);
  });
  trim.pad(0,.367,.124,4.13,.013,.01,0x986454,'z',.004);
  // IR receiver and standby light.
  dark.pad(1.91,.445,.135,.19,.076,.011,0x0e0b13,'z',.035);
  const lamp = new T.MeshBasicMaterial({color:0xff6842,toneMapped:false});
  panel(tv,1.91,.445,.147,.069,.023,lamp);
  for(let i=0;i<5;i++) {
    dark.pad(2.14,.665+i*.15,-.003,.045,.10,.023,0x171422,'x',.018);
  }
  print(tv,0,2.311,-.298,2.96,.27,592,54,g => {
    g.fillStyle = '#090812';
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 40; i++) g.fillRect(4 + i * 14.8, 3 + row * 28, 6.4, 22);
    }
  },'-z');
  for (const x of [-.56,.56]) for (const row of [-.04,.31]) {
    dark.pad(x,1.6+row,-.302,.066,.066,.01,0x0a0915,'z',.035,2);
  }
  dark.pad(-.91,1.09,-.314,1.02,.43,.03,0x120f19);
  print(tv,-.91,1.09,-.316,.96,.39,480,195,g => {
    g.fillStyle='#a59aa5';
    g.font='bold 27px monospace';
    g.fillText('HDMI 1',70,38);
    g.fillText('HDMI 2',220,38);
    g.fillText('LAN',390,38);
    g.fillStyle='#d99366';
    for(const cx of [70,220,390]){
      g.fillRect(cx-45,80,90,56);
      g.fillStyle='#03020b';
      g.fillRect(cx-40,85,80,46);
      g.fillStyle='#d99366';
    }
  },'-z');
  print(tv,.91,1.25,-.299,.9,.52,444,266,g => {
    g.fillStyle='#b6a9b6';
    g.fillRect(0,0,444,266);
    g.fillStyle='#201829';
    g.font='bold 37px Arial';
    g.fillText('SAMSUNG',222,40);
    g.font='24px monospace';
    g.fillText('ORSAY   •   1920 × 1080',222,92);
    for(let k=0;k<88;k++)g.fillRect(46+k*4,148,k%3===0?3:1,72);
  },'-z');

  // Elliptic stand, stacked rim and neck.
  trim.shape(0,0,0,[
    [2.26,1.30,3,0,0x100c18],[2.44,1.41,3,.032,0x493b50],
    [2.44,1.41,3,.062,0x30273d],[2.39,1.367,3,.084,0x9c8090],
    [2.26,1.26,3,.10,0x32273e],[1.56,.86,3,.127,0x241d2b],
    [.9,.61,3,.14,0x47384c]
  ],'y',true,10);
  casing.shape(0,0,-.076,[
    [.72,.49,.18,.11,0x201a2b],[.62,.435,.174,.16,0x514159],
    [.53,.365,.13,.28,0x352c42],[.57,.38,.13,.55,0x30293f]
  ],'y');
  trim.pad(0,.186,-.08,.595,.418,.024,0xab8f9e,'y',.13);
  casing.finish();
  dark.finish();
  trim.finish();

  // Remote. Positive Z faces the viewer and holds the lower keys.
  remote.position.set(1.61,0,.954);
  remote.rotation.y=.38;
  const body = batch(remote,0x473951,34);
  const caps = batch(remote,0x33283c,28);
  body.shape(0,0,0,[
    [.383,1.458,.107,0,0x211b2e], [.475,1.55,.112,.049,0x30283c],
    [.481,1.56,.114,.08,0x1c1826],[.477,1.55,.111,.09,0x686174],
    [.479,1.553,.112,.108,0x231d2d],[.431,1.508,.093,.144,0x5d4b58],
    [.394,1.465,.077,.15,0x1c1726]
  ],'y',true,5);
  function key(x,z,w,h,color,r=.019) {
    caps.shape(x,0,z,[
      [w,h,r,.147,0x181423],[w,h,r,.172,color],[w-.008,h-.008,r,.18,color]
    ],'y',true,r > .1 ? 5 : 2);
  }
  key(-.132,-.645,.098,.098,0xff4136,.055);
  key(.129,-.645,.101,.076,0x77728a);
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)key(i*.126,-.532+.093*j,.102,.072,0x666176);
  for(let x of [-.136,.136])key(x,-.085,.085,.182,0xa9a3b2);
  key(0,-.085,.083,.083,0xfb8c3a,.05);
  key(0,.178,.304,.304,0x938596,.2);
  caps.pad(0,.181,.178,.181,.181,.01,0x171420,'y',.108,5);
  caps.pad(0,.192,.178,.143,.143,.015,0x4b435b,'y',.09,5);
  [0xe8494a,0x56c871,0xfac748,0x3388ff].forEach((col,i)=>key((i-1.5)*.095,.414,.079,.059,col));
  for(let i=-1;i<=1;i++)key(i*.126,.515,.1,.066,0x666176);
  body.finish();
  caps.finish();
  print(remote,0,.181,0,.42,1.44,336,1152,g => {
    g.translate(168,576);
    g.scale(800,800);
    g.font='bold 0.047px Arial';
    g.fillStyle='#fff7e9';
    g.fillText('⏻',-.132,-.645);
    g.fillText('TV',.129,-.645);
    for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)g.fillText('123456789–0+'[j*3+i+1],i*.126,-.529+.093*j);
    g.fillStyle='#14101c';
    for(const x of [-.136,.136]) {
      g.fillText('+',x,-.126);
      g.fillText('−',x,-.038);
    }
  },'y');
  print(remote,0,.208,.178,.14,.14,92,92,g=>{
    g.fillStyle='#efebee';
    g.font='bold 40px Arial';
    g.fillText('OK',46,46);
  },'y');
  print(remote,0,.151,.633,.30,.067,260,72,g=>{
    g.fillStyle='#e2d5df';
    g.font='bold 37px Arial';
    g.fillText('SAMSUNG',130,36);
  },'y');

  return tv;
}
