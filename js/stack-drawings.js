// Planos en proyección paralela. Cada pieza guarda el desplazamiento que
// tendrá al separar el dibujo. La miniatura y la vista ampliada usan el mismo SVG.
const ink = '#10131b', steel = '#242934', lid = '#414958', copper = '#ffab77';
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const part = (x, y, body) =>
  `<g class="part" style="--dx:${x}px;--dy:${y}px">${body}</g>`;
const line = (d, color = 'currentColor', fill = 'none') =>
  `<path d="${d}" stroke="${color}" fill="${fill}"/>`;
const rect = (x, y, w, h, fill = ink, stroke = 'currentColor', r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const front = (x, y, body) => group(`matrix(1 .2 0 1 ${x} ${y})`, body);
const top = (x, y, body) => group(`matrix(1 .2 .6 -.49 ${x} ${y})`, body);

function box(x, y, w, h, d, color = lid) {
  return front(x, y, rect(0, 0, w, h, steel)) +
    group(`matrix(.6 -.49 0 1 ${x + w} ${y + w * .2})`, rect(0, 0, d, h)) +
    top(x, y, rect(0, 0, w, d, color));
}

function board(w, d) {
  const x = w / 2 - 17, y = d / 2 - 15;
  return rect(0, 0, w, d, '#19232a', copper) +
    repeat(8, i => {
      const a = 6 + i * 4, b = y + i * 4;
      return line(`M6 ${a}H20L32 ${b}H${x}M${w - 6} ${d - a}H${w - 28}L${w - 41} ${b}H${x + 34}`, copper);
    }) + rect(x, y, 34, 30, steel) + rect(x + 7, y + 6, 20, 18, ink, copper) +
    repeat(4, i => rect(12 + i * 11, d - 20, 7, 14)) +
    repeat(5, i => line(`M${x + 8 + i * 5} ${y}v-6m0 36v6`));
}

function router() {
  const antenna = (x, y, a) => group(`translate(${x} ${y}) rotate(${a})`,
    rect(-4, -44, 8, 44, steel, 'currentColor', 2) + rect(-4, -41, 8, 4, copper, 'none') +
    rect(-6, -8, 12, 11, ink, copper, 1));
  return part(0, 43,
    box(26, 120, 139, 4, 74, ink) + box(23, 99, 145, 21, 80) + front(23, 99,
      rect(5, 3, 90, 15, ink, '#868e9e', 1) +
      repeat(12, i => rect(10 + i * 6.6, 8, 4, 5, i < 9 ? copper : steel, 'none')) +
      line('M102 7h13m-13 4h13m-13 4h13') + rect(125, 4, 13, 13, copper, ink, 2)) +
    top(23, 99, rect(5, 6, 135, 68, ink) + repeat(6, i => line(`M12 ${15 + i * 8}h121`, steel))) +
    group('matrix(.6 -.49 0 1 168 128)', repeat(4, i => rect(9 + i * 17, 5, 12, 10, ink, copper)))) +
    part(0, 0, box(25, 96, 141, 3, 77) + top(25, 96, board(141, 77))) +
    part(0, -43, box(23, 89, 145, 7, 80) +
      top(23, 89, repeat(8, i => line(`M12 ${10 + i * 5}h18m85 0h18`, '#adb6c1')) +
        rect(48, 20, 49, 32, ink) + line('M56 29v14l8-9 8 9V29m5 14 6-14 7 14', copper)) +
      antenna(76, 59, -10) + antenna(200, 82, 11));
}

function keyboard() {
  const rows = [
    [14, 11, 11, 47, 11, 11, 11, 11, 11, 11],
    [20, ...Array(10).fill(11), 20],
    [16, ...Array(10).fill(11), 24],
    [14, ...Array(11).fill(11), 15],
    [...Array(12).fill(11), 15]
  ];
  return part(0, 47, box(10, 99, 165, 12, 92) +
      top(10, 99, rect(4, 5, 157, 82, steel) + repeat(5, i => line(`M10 ${13 + i * 16}h144`, ink)))) +
    part(0, -7, top(12, 98, board(161, 89))) +
    rows.reverse().map((keys, row) => {
      const d = 76 - row * 18;
      let at = 4;
      return part(0, -73 + row * 2, keys.map((w, i) => {
        const x = 10 + at + d * .6, y = 90 + at * .2 - d * .49;
        const accent = w > 21 || (row === 0 && i === 0);
        at += w + 1;
        return box(x, y, w, 7, 14, accent ? copper : lid) +
          top(x, y, line(`M3 9h${w - 6}`, accent ? ink : 'currentColor'));
      }).join(''));
    }).join('');
}

function screen(project) {
  const images = {
    tv: line('M56 21l34 18-34 18Z', copper, copper) +
      rect(10, 72, 118, 2, steel, 'none') + rect(10, 72, 58, 2, copper, 'none'),
    code: line('M13 14l9 7-9 7m15 0h14M13 43h35m6 0h22M21 54h32m5 0h50M21 65h58', copper),
    frontend: rect(9, 9, 118, 11, steel) + rect(99, 12, 23, 5, copper, 'none') +
      repeat(3, i => group(`translate(${10 + 41 * i} 28)`, rect(0, 0, 34, 27, steel) +
        line('M0 26l11-11 6 5 7-9 10 15M0 35h32m-32 7h17', copper)))
  };
  return part(0, 41, box(85, 143, 58, 4, 28) + box(111, 116, 14, 25, 9)) +
    part(44, -35, box(43, 26, 146, 94, 12, steel) +
      front(43, 26, repeat(6, i => line(`M12 ${9 + i * 4}h122`, '#808998')) + rect(57, 41, 32, 24))) +
    part(0, 0, front(48, 30, board(136, 83))) +
    part(-44, 33, front(43, 26, rect(0, 0, 146, 94, steel, 'currentColor', 3) +
      rect(5, 5, 136, 81, ink) + rect(68, 89, 10, 2, copper, 'none') +
      group('translate(5 5)', images[project])));
}

function rack(project) {
  const slots = project === 'queue' ? 3 : 8;
  return repeat(3, i => {
    const y = 118 - 30 * i;
    return part(0, 35 - 42 * i, box(35, y, 131, 22, 62) +
      front(35, y, repeat(slots, j => {
        const step = 102 / slots, x = 5 + step * j;
        return rect(x, 4, step - 4, 14, i === j && project === 'store' ? copper : ink) +
          (project === 'queue' ? line(`M${x} 4l15 9 15-9`, copper) : '');
      }) + rect(113, 6, 10, 4, copper, 'none') + line('M113 15h10')) +
      top(35, y, repeat(6, j => line(`M12 ${9 + j * 7}h20m67 0h20`))));
  });
}

function cube() {
  return part(0, 49, box(49, 133, 96, 7, 75, ink)) +
    repeat(3, i => part(0, 32 - i * 32, repeat(3, j => repeat(3, k =>
      box(57 + k * 28 + (2 - j) * 16.8, 106 - i * 27 + k * 5.6 - (2 - j) * 13.72,
        26, 25, 26, i === 2 && j === 1 && k === 1 ? copper : lid)))));
}

function lock() {
  return part(0, -42, line('M84 90V65a36 32 0 0 1 72 0v25h-14V65a22 19 0 0 0-44 0v25Z', 'currentColor', lid)) +
    part(0, 0, box(64, 76, 100, 57, 24) + front(69, 81, board(90, 45))) +
    part(0, 45, front(64, 76, rect(0, 0, 100, 57, steel, 'currentColor', 4) +
      line('M42 42l4-14a9 9 0 1 1 8 0l4 14Z', copper, copper) +
      repeat(4, i => line(`M8 ${20 + i * 5}h17m50 0h17`))));
}

const drawings = {
  dns: router, teclea: keyboard, tv: () => screen('tv'), gallery: cube,
  frontend: () => screen('frontend'), code: () => screen('code'),
  store: () => rack('store'), queue: () => rack('queue'), ssh: lock, http: () => rack('http')
};

// Ejes de montaje visibles únicamente en el despiece.
const guides = {
  dns: 'M28 47v99m134-72v101M210 36v103M74 9v107',
  teclea: 'M19 29v122M170 61v124M220 19v114M70-11v125',
  tv: 'M0 60l88-70m58 99 88-70M0 154l88-70m58 99 88-70',
  gallery: 'M59 20v164M137 39v163M188 8v162M105-20v165',
  ssh: 'M91 46v80M149 46v80M69 79v53M159 100v53'
};

export function drawing(id) {
  const guide = guides[id] || (['frontend','code'].includes(id) ? guides.tv :
    'M40 9v147M163 36v146M199 7v142M75-12v138');
  return `<svg viewBox="0 0 240 180" fill="none" stroke="currentColor" stroke-linejoin="round"
    stroke-linecap="round" stroke-width="1.5" aria-hidden="true">
      <path class="guides" stroke="${copper}" stroke-dasharray="2 4" d="${guide}"/>
      ${drawings[id]()}</svg>`;
}
