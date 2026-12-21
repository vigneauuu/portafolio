// La cinta y las iniciales comparten los mismos puntos. La posición se calcula
// a partir del tiempo transcurrido para que la forma no dependa de los FPS.
const TAU = 2 * Math.PI;
const dusk = ['#a08bff', '#bf9eff', '#ed99db', '#ff987e', '#ffbc82', '#ffe6b4'];
const night = ['#65d6ff', '#88f6ed', '#86c9ff', '#9b92ff', '#dbadff', '#ffe2f2'];
const clamp = v => Math.min(1, Math.max(0, v));
function smooth(v) {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
}

// Muestrea Space Grotesk a tamaño acotado, incluso en pantallas Retina.
// Mantén el avance de cada letra y el espaciado de .monogram.
function sample(size) {
  const em = size < 190 ? 136 : 184;
  const mask = document.createElement('canvas');
  mask.width = em * 2;
  mask.height = em;
  const pen = mask.getContext('2d', { willReadFrequently: true });
  if (!pen) return [];
  pen.font = '600 ' + em + 'px ' + getComputedStyle(document.querySelector('#hero-name')).fontFamily;
  const m = pen.measureText('M');
  const baseline = (em + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 || em * .845;
  let width = 0;
  for (const letter of 'MV.') {
    pen.fillText(letter, width, baseline);
    width += pen.measureText(letter).width - em * .06;
  }
  let ink;
  try {
    ink = pen.getImageData(0, 0, mask.width, em).data;
  } catch {
    // Algunos navegadores bloquean la lectura de píxeles.
    return [];
  }
  const points = [];
  for (let x = 0; x < width; x += 2) {
    for (let y = 0; y < em; y += 2) {
      if (ink[(y * mask.width + x) * 4 + 3] < 110) continue;
      const seed = Math.random();
      const u = x / width;
      points.push({
        x: (x - width / 2 + Math.random() * 1.4) * size / em,
        y: (y - em / 2 + Math.random() * 1.4) * size / em,
        u: u + (Math.random() - .5) * .24,
        v: Math.random() * 2 - 1,
        seed, phase: seed * TAU, dot: u > .86
      });
    }
  }
  // Distribución uniforme en la cinta, incluso en los espacios entre letras.
  points.forEach((p, i) => { p.u = i / points.length + (p.u - .5) * .13; });
  return points;
}

// Un atlas pequeño evita crear desenfoques y degradados para cada partícula.
const atlases = new Map();
function sprites(colors) {
  if (atlases.has(colors)) return atlases.get(colors);
  const sheet = document.createElement('canvas');
  sheet.width = 48 * colors.length;
  sheet.height = 48;
  const g = sheet.getContext('2d');
  if (!g) return null;
  colors.forEach((color, i) => {
    const cx = i * 48 + 24;
    const light = g.createRadialGradient(cx, 24, 0, cx, 24, 24);
    light.addColorStop(0, '#fff');
    light.addColorStop(.09, color);
    light.addColorStop(.15, color + '84');
    light.addColorStop(.32, color + '19');
    light.addColorStop(1, color + '00');
    g.fillStyle = light;
    g.fillRect(i * 48, 0, 48, 48);
  });
  // En WebKit, usar otro canvas como fuente puede forzar una copia por punto.
  const image = new Image();
  image.src = sheet.toDataURL();
  atlases.set(colors, image);
  return image;
}

function bounds(host, opening) {
  const { width, height, top } = host.getBoundingClientRect();
  if (opening) {
    const mark = host.querySelector('.monogram');
    const rect = mark.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(mark).fontSize);
    const center = rect.top + rect.height / 2;
    const y = Math.max(0, center - 1.5 * size);
    return { left: 0, top: y, width, height: Math.min(height - y, size * 3), cy: center - y, size };
  }
  const copy = host.querySelector('.intro-copy').getBoundingClientRect();
  const bottom = host.querySelector('.scene-settings').getBoundingClientRect().top - top;
  const portrait = width <= 700;
  const left = portrait ? 0 : copy.right - 24;
  const start = portrait ? copy.bottom - top - 15 : 60;
  const h = bottom - start + 20;
  const w = width - left;
  return { left, top: start, width: w, height: h, cy: h * .49, size: Math.min(w * .4, h * .69, 310) };
}

let active;
export function stopSignature() {
  if (!active) return;
  cancelAnimationFrame(active.frame);
  active.detach?.();
  active.canvas.remove();
  active = null;
}

export function playSignature(host, clock, offset = 0) {
  stopSignature();
  const opening = Boolean(clock);
  const box = bounds(host, opening);
  const { width, height, size, cy } = box;
  if (size < 40) return false;
  const colors = document.querySelector('.intro-hero.night') ? night : dusk;
  const sheet = sprites(colors);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !sheet) return false;
  const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(1650000 / (width * height)));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.className = 'signature';
  canvas.setAttribute('aria-hidden', 'true');
  for (const key of ['left','top','width','height']) canvas.style[key] = box[key] + 'px';
  ctx.scale(dpr, dpr);
  ctx.globalCompositeOperation = 'lighter';
  const cx = width / 2;
  let points = sample(size);
  if (!points.length) return false;
  host.append(canvas);
  const state = active = { canvas };
  const start = performance.now();
  const amp = Math.min(size * .91, height * .4);
  const pitch = size / (size < 190 ? 136 : 184);
  const spectrum = ctx.createLinearGradient(0, 0, width, 0);
  colors.forEach((color, i) => spectrum.addColorStop(i / (colors.length - 1), color));
  const haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 1.36);
  haze.addColorStop(0, colors[2] + '42');
  haze.addColorStop(1, colors[0] + '00');
  if (document.fonts.status === 'loading') {
    document.fonts.ready.then(() => { if (active === state) points = sample(size); });
  }

  // Una onda breve aparta los puntos sin capturar el gesto de desplazamiento.
  let touch;
  function ripple(event) {
    if (event.target !== host) return;
    touch = { x: event.offsetX - box.left, y: event.offsetY - box.top, start: performance.now() };
  }
  if (!opening) {
    host.addEventListener('pointerdown', ripple, { passive: true });
    host.addEventListener('pointermove', ripple, { passive: true });
    state.detach = () => {
      host.removeEventListener('pointerdown', ripple);
      host.removeEventListener('pointermove', ripple);
    };
  }

  // La profundidad de la onda también determina el tamaño y la luz de los puntos.
  const spread = width * 1.06;
  let sx, sy, depth;
  function surface(u, v, flow) {
    const a = u * TAU * 1.2 - flow;
    const twist = a * .72 + flow * 1.34;
    depth = Math.sin(twist) * v;
    sx = (u - .5) * spread * (1 + depth * .17) + amp * .17 * Math.cos(a + v);
    sy = amp * (.48 * Math.sin(a) + .18 * Math.sin(a * 1.72 + flow) + .53 * v * Math.cos(twist));
  }

  // Si varios cuadros tardan más de 33 ms, conserva la trayectoria con
  // menos puntos. La siguiente reproducción vuelve a probar la calidad alta.
  let last = 0, slow = 0, stride = 1;
  function draw(now) {
    const time = Math.max(0, (opening ? clock.currentTime - offset : now - start) / 1000);
    const end = opening ? 1.34 : 3.6;
    if (time >= end || !canvas.isConnected) return stopSignature();
    if (last && stride === 1) {
      slow = now - last > 33 ? slow + 1 : 0;
      if (slow >= 4) stride = 2;
    }
    last = now;
    const t = opening ? time : time * .68;
    const fade = smooth((end - time) / (opening ? .29 : .6));
    const release = opening ? 0 : smooth((time - 2.36) / 1.22);
    const flow = t * 3.4;
    const wave = touch ? clamp((now - touch.start) / 700) : 1;
    ctx.clearRect(0, 0, width, height);
    canvas.style.opacity = fade * (opening ? 1 : smooth(time / .28));
    ctx.globalAlpha = .65;
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);
    const silk = (1 - smooth((t - .25) / .42)) + release;
    if (silk > 0) {
      ctx.strokeStyle = spectrum;
      ctx.lineWidth = .7;
      for (let j = -7; j <= 7; j++) {
        ctx.globalAlpha = silk * (j % 3 ? .18 : .4);
        ctx.beginPath();
        for (let i = -10; i <= 110; i++) {
          surface(i / 100, j / 7, flow);
          ctx.lineTo(cx + sx, cy + sy);
        }
        ctx.stroke();
      }
    }
    const shine = opening ? (t - .62) * 2.4 : (time - 1.52) * 1.45;
    const scale = stride === 1 ? pitch : pitch * 1.34;
    for (let i = 0; i < points.length; i += stride) {
      const p = points[i];
      const f = smooth((t - .18 - p.u * .23 - p.seed * .13) / .56) * (1 - release);
      surface(p.u, p.v, flow);
      sy += amp * (p.seed - .5) * (.07 + .54 * p.v ** 4);
      const drift = Math.sin(p.phase + flow) * pitch * .44;
      let x = cx + sx + (p.x - sx + drift) * f;
      let y = cy + sy + (p.y - sy + drift) * f;
      if (wave < 1) {
        const dx = x - touch.x;
        const dy = y - touch.y;
        const r = Math.sqrt(dx * dx + dy * dy) || 1;
        const k = (r / size - wave * 1.8) * 6;
        const push = amp * .34 * (1 - wave) / ((1 + k * k) * r);
        x += dx * push;
        y += dy * push;
      }
      const tone = p.dot ? 4 : Math.floor(5.99 * clamp(p.u + p.v * .19));
      const light = .5 + .5 * Math.sin(p.phase * 19 + flow * 2);
      const glow = Math.max(0, 1 - 6 * Math.abs(shine - p.u));
      const radius = (2.15 + light * 3.2 + 2 * glow + depth * 1.6 * (1 - f)) * scale;
      ctx.globalAlpha = clamp(.45 + .51 * light + depth * .19 * (1 - f) + glow * .3);
      ctx.drawImage(sheet, 48 * tone, 0, 48, 48, x - radius, y - radius, radius * 2, radius * 2);
      if (p.seed < .008 && light > .3) {
        const arm = radius * 1.4 * light;
        ctx.fillStyle = '#fff1da';
        ctx.globalAlpha = (light - .3) * .95;
        ctx.fillRect(x - arm, y - .4, arm * 2, .8);
        ctx.fillRect(x - .4, y - arm, .8, arm * 2);
      }
    }
    state.frame = requestAnimationFrame(draw);
  }
  state.frame = requestAnimationFrame(draw);
  return true;
}
