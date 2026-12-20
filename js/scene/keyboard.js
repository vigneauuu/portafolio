import { sunsetMaterial } from './shade.js?v=2c94ef45c208';

// MV·65. Units are in desk space. The front edge is +Z and the base rests at Y=0.
export function makeKeyboard(THREE) {
  const group = new THREE.Group();
  group.name = 'MV·65';
  const cream = '#f7e7c6', shell = '#eddbb8', ink = '#342d47';
  const violet = '#756c8c', lilac = '#a598b1', coral = '#ff5b42', honey = '#ffb25a';
  const rows = [
    [['Esc', 1, coral], ...'1234567890\'¡', ['⌫', 2, violet]],
    [['Tab', 1.5, lilac], ...'QWERTYUIOP`+', ['Ç', 1.5, lilac]],
    [['Bloq', 1.75, lilac], ...'ASDFGHJKLÑ´', ['Enter', 2.25, coral]],
    [['⇧', 1.25, violet], '<', ...'ZXCVBNM,.-', ['⇧', 1.75, violet], ['↑', 1, violet]],
    [['Ctrl', 1.25, violet], ['◆', 1.25, lilac], ['Alt', 1.25, lilac], [' ', 6, coral],
      ['AltGr', 1.25, lilac], ['Fn', 1, lilac], ...['←','↓','→'].map(s => [s, 1, violet])]
  ];
  const aliases = {
    Escape:'Esc', Backspace:'⌫', Shift:'⇧', Control:'Ctrl', CapsLock:'Bloq', Meta:'◆',
    ArrowLeft:'←', ArrowRight:'→', ArrowUp:'↑', ArrowDown:'↓', Space:' ', Spacebar:' ',
    Comma:',', Minus:'-', Period:'.', Semicolon:'Ñ', AltGraph:'AltGr'
  };
  const atlasW = 2048, atlasH = 1024;
  const atlas = document.createElement('canvas');
  atlas.width = atlasW;
  atlas.height = atlasH;
  const ctx = atlas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, atlasW, atlasH);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  // Each pair of rounded contours forms a bevel or a side, without separate meshes.
  const colors = new Map();
  function batch() {
    const xyz = [], rgb = [], uv = [], faces = [];
    let previous, first;
    function ring(x, y, z, w, d, radius, color, light = 1, corners = 3, texture = null) {
      if (!colors.has(color)) colors.set(color, new THREE.Color(color));
      const c = colors.get(color);
      const start = xyz.length / 3;
      const r = Math.min(radius, w / 2, d / 2);
      for (let edge = 0; edge < 4; edge++) {
        const sx = [1,-1,-1,1][edge], sz = [1,1,-1,-1][edge];
        for (let i = 0; i <= corners; i++) {
          const t = (edge + i / corners) * Math.PI / 2;
          const dx = (w / 2 - r) * sx + Math.cos(t) * r;
          const dz = (d / 2 - r) * sz + Math.sin(t) * r;
          xyz.push(x + dx, y, z + dz);
          rgb.push(c.r * light, c.g * light, c.b * light);
          if (texture) {
            const [u,v,tw,td] = texture;
            uv.push((u + tw * dx / w) / atlasW, 1 - (v + td * dz / d) / atlasH);
          } else uv.push(.99,.01);
        }
      }
      const n = 4 * (corners + 1);
      if (previous != null) {
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n;
          faces.push(previous+j, start+j, previous+k, previous+k, start+j, start+k);
        }
      } else first = start;
      previous = start;
    }
    function finish(bottom = true, top = true, corners = 3) {
      for (let i = 1; i < 4 * (corners + 1) - 1; i++) {
        if (bottom) faces.push(first, first+i, first+i+1);
        if (top) faces.push(previous, previous+i+1, previous+i);
      }
      previous = null;
    }
    function part(x,y,z,w,h,d,color,r=.01) {
      ring(x,y,z,w,d,r,color,.7,1);
      ring(x,y+h,z,w,d,r,color,1,1);
      finish(false,true,1);
    }
    function mesh(material, name) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz,3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
      geometry.setIndex(faces);
      geometry.computeVertexNormals();
      const object = new THREE.Mesh(geometry, material);
      object.name = name;
      group.add(object);
      return object;
    }
    return {xyz,ring,finish,part,mesh};
  }

  const base = batch(), caps = batch(), lamps = batch();
  const zOffset = .042;
  const body = (w,d,y,c,l=1,r=.073,z=0) => base.ring(0,y,z,w,d,r,c,l,5);
  body(4.22,1.42,.013,shell,.45);
  body(4.32,1.52,.049,shell,.82);
  body(4.32,1.52,.067,shell,.76);
  body(4.32,1.52,.069,ink,.85);
  body(4.31,1.51,.079,ink,.85);
  body(4.35,1.55,.081,shell,.82);
  body(4.35,1.55,.13,shell,.91);
  body(4.34,1.54,.145,shell);
  body(4.31,1.51,.156,shell,1.12);
  body(4.275,1.475,.158,shell);
  body(4.16,1.365,.158,shell,.99,.042,zOffset);
  body(4.125,1.336,.151,shell,.74,.028,zOffset);
  body(4.098,1.316,.13,ink,.95,.022,zOffset);
  body(4.098,1.316,.096,ink,.56,.022,zOffset);
  base.finish(true,true,5);

  // Feet, rear connector, vents, inset brand plaque and status lights.
  for (const x of [-1.85,1.85]) for (const z of [-.54,.54])
    base.part(x,0,z,.4,.026,.17,ink,.035);
  base.part(-1.35,.073,-.752,.19,.055,.04,ink);
  for (let i = 0; i < 22; i++)
    base.part(-.55 + i * .054,.158,-.688,.026,.002,.07,'#907861');
  base.part(-1.726,.158,-.688,.595,.004,.088,ink,.012);
  for(let i=0;i<3;i++){
    base.part(-1.98 + i*.044,.162,-.688,.032,.002,.065,[coral,honey,cream][i]);
    base.part(1.72 + i*.111,.158,-.688,.076,.004,.051,'#594458');
    lamps.part(1.72 + i*.111,.162,-.688,.054,.007,.031,['#adff91','#ffa460','#81eaff'][i]);
  }
  ctx.font = 'bold 61px monospace';
  ctx.fillStyle = ink;
  ctx.fillRect(32,866,472,106);
  ctx.fillStyle = cream;
  ctx.fillText('M V  ·  6 5',268,920);
  base.ring(-1.646,.163,-.688,.427,.08,.007,'#ffffff',1,1,[268,919,460,94]);
  base.finish(false,true,1);

  const keys = new Map();
  const pitchX=.272, pitchZ=.261;
  rows.forEach((row,ri) => {
    let place=0;
    for(const item of row) {
      const [label, units=1, tint] = typeof item === 'string' ? [item] : item;
      const home = label === 'F' || label === 'J';
      const c = tint || (home ? honey : cream);
      const w = units * pitchX - .011, d = pitchZ - .011;
      const x = (place + units / 2 - 7.5) * pitchX;
      const z = zOffset + (ri - 2) * pitchZ;
      const y = .319 - ri * .008 + (ri === 4 ? .011 : 0);
      const start = caps.xyz.length;
      // Separate UV cells with wide padding to keep glyphs clean at an angle.
      const u = (place + units/2)*132, v = ri*160+80;
      const tex = [u,v,units*121,126];
      if (c === violet) {
        ctx.fillStyle = violet;
        ctx.fillRect(u - units*64, v-74, units*128,148);
      }
      ctx.fillStyle = c === violet ? '#fff4d6' : ink;
      ctx.font = 'bold ' + (label.length > 1 ? 43 : 72) + 'px monospace';
      ctx.fillText(label, u, v+2, units*105);
      const cap = (inset, dy, brightness, texArea=null) =>
        caps.ring(x,y+dy,z,w-inset,d-inset,Math.max(.017,.031-inset*.125),c,brightness,1,texArea);
      cap(.004,-.134,.33);
      cap(0,-.113,.55);
      cap(.022,-.053,.75);
      cap(.038,-.017,.92);
      cap(.051,-.004,1.12);
      cap(.065,0,1.08);
      caps.finish(false,false,1);
      caps.ring(x,y,z,w-.065,d-.065,.031-.065*.125,c === violet ? '#ffffff' : c,1,1,tex);
      caps.finish(false,true,1);
      if (home) caps.part(x,y,z+.066,.078,.006,.012,'#784a37',.006);
      keys.set(label.toLowerCase(), {start,end:caps.xyz.length,down:null});
      place+=units;
    }
  });

  const map = new THREE.CanvasTexture(atlas);
  map.colorSpace = THREE.SRGBColorSpace;
  const plastic = sunsetMaterial(THREE,{map,specular:0x241d30,shininess:16});
  base.mesh(plastic,'Chasis');
  const movable = caps.mesh(plastic,'Teclas');
  lamps.mesh(new THREE.MeshBasicMaterial({vertexColors:true}),'Indicadores');
  const position = movable.geometry.attributes.position;
  position.setUsage(THREE.DynamicDrawUsage);
  const active = new Set();
  group.userData.press = key => {
    const normalized = aliases[key] || String(key).replace(/^(Key|Digit)/,'');
    const cap = keys.get(normalized.toLowerCase());
    if (!cap) return false;
    cap.down = null;
    active.add(cap);
    return true;
  };
  group.userData.tick = (time, quiet) => {
    if (!active.size) return false;
    let moved = false;
    for (const cap of active) {
      if (cap.down === null) cap.down = time;
      const dt = quiet ? .232 : Math.max(0,time - cap.down);
      const dip = dt < .072 ? 1 : Math.pow(Math.max(0,1-(dt-.072)/.16),2);
      if (dt >= .232) active.delete(cap);
      if (cap.dip === dip) continue;
      cap.dip = dip;
      for (let i=cap.start+1;i<cap.end;i+=3)
        position.array[i] = caps.xyz[i] - .064 * dip;
      // Each cap occupies a contiguous range in the shared position buffer.
      position.addUpdateRange(cap.start, cap.end - cap.start);
      moved = true;
    }
    if (moved) position.needsUpdate = true;
    return active.size > 0;
  };
  return group;
}
