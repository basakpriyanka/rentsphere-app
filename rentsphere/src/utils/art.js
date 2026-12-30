// Original SVG illustrations used when a listing has no uploaded photo (all demo listings).
const hash = (s) => {
  let h = [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
};
const pick = (h, n, a) => a[(h >>> n) % a.length];
const uri = (body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice">${body}</svg>`);
const rect = (x, y, w, h, fill, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-6, -10, 12, 60, '#7c5a43', 4)}<circle cy="-40" r="44" fill="#2f8f6b"/><circle cx="-30" cy="-12" r="30" fill="#3aa57c"/><circle cx="30" cy="-16" r="32" fill="#27805f"/></g>`;

function exterior(h, house) {
  const [sky1, sky2] = pick(h, 17, [['#bfdcf5','#eef6fd'],['#fcd9b8','#fdf1e6'],['#c9d5f3','#f1f3fc'],['#bfe8e1','#eefaf8']]);
  const wall = pick(h, 5, ['#f5efe6','#e8d3c0','#dfe6ee','#f3e1b9','#d9e8dc','#efd3cc']);
  const trim = pick(h, 8, ['#0f2a4a','#8a4b35','#1f5c4a','#47556b']);
  let b = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>${rect(0,0,800,520,'url(#s)')}<circle cx="${620 + (h % 90)}" cy="90" r="38" fill="#fff" opacity=".8"/>`;
  for (let i = 0; i < 9; i++) b += rect(i * 95 - 10, 250 + ((h >>> i) % 120), 80, 220, '#9fb3c8', 4, 'opacity=".35"');
  if (house) {
    b += rect(190, 240, 420, 200, wall) + `<path d="M160 250 L400 110 L640 250 Z" fill="${trim}"/>` + rect(370, 340, 64, 100, trim, 6);
    for (const x of [225, 300, 460, 535]) b += rect(x, 285, 50, 62, '#7fb0d6', 6, 'stroke="#fff" stroke-width="6"');
  } else {
    // Walk-up blocks with balconies, grilles and rooftop water tanks, in three layouts.
    const block = (x, w, floors, cols, paint) => {
      const top = 450 - floors * 56;
      let o = rect(x + 22, top - 44, 54, 30, '#6b7b8f', 6) + rect(x + 28, top - 16, 6, 6, '#56627a') + rect(x + 64, top - 16, 6, 6, '#56627a');
      o += rect(x - 8, top - 12, w + 16, 14, trim, 3) + rect(x, top, w, 450 - top, paint) + rect(x + w * 0.68, top, w * 0.32, 450 - top, trim, 0, 'opacity=".12"');
      const gap = (w - 24) / cols;
      for (let f = 0; f < floors - 1; f++) {
        const y = top + 14 + f * 56;
        for (let c = 0; c < cols; c++) {
          const wx = x + 16 + c * gap, lit = hash(`${h}-${x}-${f}-${c}`) % 4 === 0;
          o += rect(wx, y, gap - 16, 36, lit ? '#ffd98a' : '#7fb0d6', 3);
          o += rect(wx - 5, y + 27, gap - 6, 13, trim, 2, 'opacity=".85"');
          for (let g = wx; g < wx + gap - 14; g += 10) o += rect(g, y + 29, 2, 9, '#fff', 0, 'opacity=".6"');
        }
      }
      return o + rect(x + w / 2 - 28, 402, 56, 48, trim, 5);
    };
    const style = (h >>> 20) % 3, other = pick(h, 11, ['#f1e3d3','#d5e0ec','#f6e7b8','#e4d9ec','#d3e6da']);
    if (style === 0) b += block(255, 290, 6 + ((h >>> 4) % 2), 3, wall);
    else if (style === 1) b += block(180, 200, 4 + ((h >>> 4) % 2), 2, other) + block(400, 230, 6, 2, wall);
    else b += block(170, 460, 4 + ((h >>> 4) % 2), 4, wall);
  }
  b += rect(0, 440, 800, 80, '#cbd5c0') + rect(0, 476, 800, 44, '#8b95a5') + tree(105 + (h % 40), 400, 1) + tree(690 - (h % 30), 408, 0.85);
  return uri(b);
}

function room(h, bed) {
  const wall = pick(h, 3, ['#eef1f5','#f6eee4','#e7f0ec','#ecebf6']);
  const soft = pick(h, 6, ['#1f4b7a','#0f766e','#b45f45','#56627a']);
  let b = rect(0, 0, 800, 520, wall) + rect(0, 390, 800, 130, '#c79d74');
  for (let i = 0; i < 9; i++) b += rect(i * 100, 390, 3, 130, '#b98d63');
  b += rect(500, 70, 220, 200, '#bfe0f7', 8, 'stroke="#fff" stroke-width="12"') + rect(606, 70, 8, 200, '#fff') + rect(470, 55, 40, 300, soft, 10, 'opacity=".55"');
  b += rect(150, 90, 150, 110, '#fff', 4) + rect(165, 105, 120, 80, soft, 2, 'opacity=".35"');
  if (bed) b += rect(110, 250, 360, 110, '#8a5a3b', 16) + rect(100, 320, 390, 100, '#fff', 14) + rect(100, 355, 390, 70, soft, 12) + rect(135, 295, 120, 46, '#f1f5f9', 18) + rect(300, 295, 120, 46, '#f1f5f9', 18);
  else b += rect(130, 260, 340, 110, soft, 28) + rect(100, 310, 400, 100, soft, 24) + rect(150, 300, 145, 62, '#fff', 14, 'opacity=".18"') + rect(305, 300, 145, 62, '#fff', 14, 'opacity=".18"') + rect(230, 430, 200, 18, '#7c5a43', 8) + rect(245, 445, 10, 35, '#7c5a43') + rect(405, 445, 10, 35, '#7c5a43');
  b += rect(640, 370, 54, 56, '#b45f45', 8) + `<path d="M667 375C630 330 630 300 660 280C668 320 672 340 667 375C680 330 705 305 725 310C715 345 695 365 667 375Z" fill="#2f8f6b"/>`;
  return uri(b);
}

// Photos dropped into src/assets/photos replace the drawings (see the README there).
const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' });
const photos = (kind) => Object.keys(files).filter((k) => k.split('/').pop().startsWith(kind)).sort().map((k) => files[k]);
const EXTERIOR = photos('exterior'), HOUSE = photos('house'), LIVING = photos('living'), BEDROOM = photos('bedroom'), BATH = photos('bath');
export const hasPhotos = EXTERIOR.length > 0;
export const heroArt = EXTERIOR[1] || exterior(hash('hero'), false);
const choose = (list, n, fallback) => (list.length ? list[n % list.length] : fallback());

export function artFor(p) {
  const h = hash(p.id + p.title);
  // Demo listings are numbered, which spreads the pictures evenly between neighbouring cards.
  const n = /^(p|10000000-)/.test(p.id) ? Number(p.id.match(/\d+$/)[0]) : h;
  const house = p.property_type === 'House';
  return [
    choose(house && HOUSE.length ? HOUSE : EXTERIOR, n, () => exterior(h, house)),
    choose(LIVING, n, () => room(h, false)),
    choose(BEDROOM, n, () => room(h >>> 1, true)),
    ...(BATH.length ? [choose(BATH, n, () => '')] : []),
  ];
}
export const imagesOf = (p) => (p.images?.length ? p.images.map((i) => i.url) : artFor(p));
const CITY_ORDER = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Mymensingh'];
export const cityArt = (city) => choose([...EXTERIOR, ...HOUSE], Math.max(0, CITY_ORDER.indexOf(city)), () => exterior(hash(city + 'city'), false));
