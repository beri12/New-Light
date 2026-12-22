/**
 * Generates the illustrated placeholder artwork in apps/web/public/media.
 *
 * These are stylised, clearly illustrative landscapes in the site palette —
 * not photographs — so nothing pretends to be a real photo of a place. Replace
 * them with licensed photography through the admin media library (or by
 * dropping files with the same names here). Run: node scripts/generate-placeholder-media.mjs
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(root, 'apps/web/public/media');

// The media folder now holds real photographs under the same names: never
// overwrite them by accident.
if (existsSync(join(OUT, 'lalibela.webp')) && process.env.FORCE !== '1') {
  console.error('public/media already holds real photos; set FORCE=1 to overwrite them with placeholders');
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const W = 1600;
const H = 1067;

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** A ridge line across the canvas: base height, roughness, peaks. */
function ridge(rand, base, amp, steps, sharpness = 1) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * W;
    const n = Math.sin(i * 0.9 + rand() * 3) * 0.5 + (rand() - 0.5) * sharpness;
    pts.push([x, base - Math.abs(n) * amp]);
  }
  return `M0 ${H} L${pts.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join(' L')} L${W} ${H} Z`;
}
/** Flat-topped escarpment ridge (Simien amba style). */
function amba(rand, base, amp) {
  let d = `M0 ${H} L0 ${base}`;
  let x = 0;
  while (x < W) {
    const w = 120 + rand() * 260;
    const top = base - amp * (0.4 + rand() * 0.6);
    d += ` L${x + w * 0.15} ${top} L${x + w * 0.7} ${top + rand() * 12} L${x + w} ${base - rand() * amp * 0.3}`;
    x += w;
  }
  return `${d} L${W} ${H} Z`;
}

const PAL = {
  dawn: ['#f6d9a8', '#e9a86a', '#b5643f'],
  day: ['#e8eef0', '#c9dde0', '#9fc1c4'],
  dusk: ['#f3c98b', '#d98656', '#7c3b2e'],
  heat: ['#fbe9c1', '#f2c27a', '#e08b3e'],
  night: ['#2a3a4a', '#1c2a36', '#121c24'],
  mist: ['#eef0e6', '#d7dccb', '#b8c2ac'],
};

function sky([a, b, c], id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
}

const LAYERS = {
  highland: ['#7f8f78', '#5e7357', '#40583f', '#2b4130', '#1a2c21'],
  arid: ['#d8b27a', '#c4925a', '#a8723f', '#7d5029', '#56351b'],
  green: ['#9db38a', '#7a9a68', '#577a4b', '#3c5d36', '#243f24'],
  stone: ['#c9a982', '#a98663', '#83634a', '#5c4535', '#3a2b22'],
  dusk: ['#b07a64', '#8a5a4c', '#673f37', '#462a27', '#2a1919'],
};

function mountains(rand, palette, kind = 'ridge') {
  return palette
    .map((fill, i) => {
      const base = H * (0.45 + i * 0.11);
      const d = kind === 'amba' && i < 3 ? amba(rand, base, 140 - i * 25) : ridge(rand, base, 120 - i * 18, 14 + i * 4, 1 + i * 0.2);
      return `<path d="${d}" fill="${fill}"/>`;
    })
    .join('');
}

function acacia(x, y, s, fill) {
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0 L-2 -60 L-18 -84 M2 -60 L20 -86" stroke="${fill}" stroke-width="6" fill="none"/><rect x="-4" y="-62" width="8" height="62"/><ellipse cx="0" cy="-92" rx="78" ry="16"/><ellipse cx="-30" cy="-100" rx="40" ry="10"/><ellipse cx="34" cy="-102" rx="44" ry="11"/></g>`;
}
function lobelia(x, y, s, fill) {
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-40" width="10" height="40"/><path d="M0 -150 C 14 -120 16 -70 10 -40 L-10 -40 C -16 -70 -14 -120 0 -150 Z"/><path d="M-30 -40 Q0 -60 30 -40 Q0 -30 -30 -40Z"/></g>`;
}
function birds(rand, color) {
  let g = '';
  for (let i = 0; i < 6; i++) {
    const x = 300 + rand() * 900;
    const y = 160 + rand() * 180;
    const s = 0.6 + rand() * 0.8;
    g += `<path d="M${x} ${y} q ${10 * s} ${-8 * s} ${20 * s} 0 q ${10 * s} ${-8 * s} ${20 * s} 0" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  return g;
}
function sun(x, y, r, color, glow = 0.35) {
  return `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="${color}" opacity="${glow * 0.35}"/><circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${color}" opacity="${glow}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
}
function water(y, top, bottom) {
  return `<linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient><rect x="0" y="${y}" width="${W}" height="${H - y}" fill="url(#wg)"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${(i * 173) % W}" y="${y + 20 + i * 22}" width="${120 + (i % 4) * 60}" height="2" fill="#ffffff" opacity=".22"/>`).join('')}`;
}

/** Motifs: one recognisable, simplified element per scene. */
const MOTIF = {
  lalibela: (_c) => `<g transform="translate(800 960)"><path d="M-560 107 L-560 -90 L560 -90 L560 107Z" fill="#6b4a33"/><rect x="-250" y="-360" width="500" height="360" fill="#9c6b45"/><rect x="-250" y="-360" width="500" height="22" fill="#7d5434"/>${[-170, -60, 60, 170].map((x) => `<rect x="${x - 18}" y="-300" width="36" height="70" rx="18" fill="#4a3020"/><rect x="${x - 18}" y="-180" width="36" height="60" fill="#4a3020"/>`).join('')}<path d="M-120 -360 h80 v-80 h80 v80 h80 v80 h-80 v-4 h-80 v4 h-80Z" fill="#b07c52" transform="translate(0 0) scale(1 .25) translate(0 -1100)"/><g fill="#7d5434"><rect x="-26" y="-440" width="52" height="150"/><rect x="-80" y="-400" width="160" height="52"/></g><rect x="-60" y="-110" width="120" height="110" fill="#3a2418"/></g>`,
  gondar: (_c) => `<g transform="translate(820 900)" fill="#7a6a58"><rect x="-300" y="-250" width="600" height="250"/><rect x="-370" y="-330" width="120" height="330" rx="60"/><rect x="250" y="-360" width="130" height="360" rx="65"/><path d="M-370 -330 a60 60 0 0 1 120 0Z" fill="#5f5243"/><path d="M250 -360 a65 65 0 0 1 130 0Z" fill="#5f5243"/><rect x="-60" y="-400" width="160" height="150" fill="#86755f"/>${[-220, -120, 120, 200].map((x) => `<rect x="${x}" y="-200" width="40" height="60" rx="20" fill="#3d332a"/>`).join('')}<rect x="-40" y="-90" width="80" height="90" rx="40" fill="#3d332a"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${-300 + i * 60}" y="-275" width="36" height="25"/>`).join('')}</g>`,
  axum: () => `<g fill="#8b7f6e">${[[700, 330, 70], [930, 230, 52], [1150, 180, 40]].map(([x, h, w]) => `<path d="M${x - w / 2} 960 L${x - w / 2} ${960 - h} Q${x} ${960 - h - w * 0.9} ${x + w / 2} ${960 - h} L${x + w / 2} 960Z"/>${Array.from({ length: Math.floor(h / 60) }, (_, i) => `<rect x="${x - w / 2 + 6}" y="${960 - 60 - i * 60}" width="${w - 12}" height="8" fill="#6c6255"/><rect x="${x - 8}" y="${960 - 48 - i * 60}" width="16" height="24" fill="#6c6255"/>`).join('')}`).join('')}</g>`,
  danakil: () => `<g>${Array.from({ length: 40 }, (_, i) => `<path d="M${(i * 97) % 1600} ${880 + (i % 5) * 34} l60 -6 l50 10 l-40 14Z" fill="#f4eecd" opacity=".75"/>`).join('')}<ellipse cx="560" cy="900" rx="220" ry="40" fill="#d8d23a" opacity=".9"/><ellipse cx="540" cy="895" rx="120" ry="22" fill="#5fae7c"/><ellipse cx="1090" cy="940" rx="160" ry="30" fill="#e8b33a"/><path d="M500 870 q30 -70 10 -150 q-30 -40 0 -90" stroke="#fff" stroke-width="18" opacity=".18" fill="none"/></g>`,
  tana: () => `<g transform="translate(860 860)"><path d="M-160 0 Q0 40 160 0 Q150 -14 120 -18 Q0 6 -120 -18 Q-150 -14 -160 0Z" fill="#c8a45c"/><path d="M-150 -6 Q0 24 150 -6" stroke="#8c6d33" stroke-width="4" fill="none"/><path d="M-10 -20 L-6 -120" stroke="#3b2f22" stroke-width="5"/><circle cx="-6" cy="-132" r="14" fill="#3b2f22"/><path d="M-20 -110 L-6 -60 L10 -110Z" fill="#c25b3a"/></g><g fill="#3f5a33">${Array.from({ length: 22 }, (_, i) => `<path d="M${40 + i * 22} ${H} L${48 + i * 22} ${H - 130 - (i % 4) * 30} L${56 + i * 22} ${H}Z"/><circle cx="${48 + i * 22}" cy="${H - 140 - (i % 4) * 30}" r="14"/>`).join('')}</g>`,
  waterfall: () => `<g><rect x="660" y="430" width="300" height="480" fill="#e9f2f2"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${665 + i * 18}" y="430" width="6" height="480" fill="#bcd6d8" opacity=".8"/>`).join('')}<ellipse cx="810" cy="910" rx="300" ry="70" fill="#f4fafa" opacity=".9"/><ellipse cx="810" cy="880" rx="420" ry="120" fill="#ffffff" opacity=".25"/></g>`,
  addis: () => `<g fill="#2e3b38">${Array.from({ length: 26 }, (_, i) => { const h = 60 + ((i * 53) % 260); const w = 40 + ((i * 31) % 50); return `<rect x="${i * 62}" y="${880 - h}" width="${w}" height="${h + 200}"/>${Array.from({ length: Math.floor(h / 30) }, (_, j) => `<rect x="${i * 62 + 8}" y="${890 - h + j * 30}" width="${w - 16}" height="6" fill="#e9c77d" opacity=".55"/>`).join('')}`; }).join('')}<rect x="980" y="520" width="16" height="380"/><path d="M960 520 h56 l-28 -50Z"/></g>`,
  harar: () => `<g transform="translate(800 960)"><rect x="-800" y="-210" width="1600" height="320" fill="#d9c39a"/><rect x="-170" y="-400" width="340" height="400" fill="#e7d6b0"/><path d="M-90 0 L-90 -170 A90 90 0 0 1 90 -170 L90 0Z" fill="#4a7a6a"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-170 + i * 34} -400 l17 -30 l17 30Z" fill="#e7d6b0"/>`).join('')}${Array.from({ length: 24 }, (_, i) => `<path d="M${-800 + i * 68} -210 l34 -30 l34 30Z" fill="#d9c39a"/>`).join('')}<rect x="-140" y="-360" width="280" height="14" fill="#2f6b8a"/></g>`,
  omo: () => `<path d="M0 860 C 300 800 520 940 820 880 S 1300 820 1600 900 L1600 960 C1300 900 1100 980 820 940 S 300 880 0 930Z" fill="#5c8f96"/>${[300, 1240].map((x) => `<g transform="translate(${x} 980)" fill="#4a3424"><path d="M-90 0 L0 -130 L90 0Z"/><rect x="-60" y="-10" width="120" height="40"/></g>`).join('')}`,
  rift: () => `<path d="M0 800 L1600 760 L1600 860 L0 900Z" fill="#8fb1b6"/>${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${520 + (i * 61) % 600}" cy="${800 + (i % 3) * 14}" rx="9" ry="4" fill="#f0a3a8"/>`).join('')}`,
  awash: () => '',
  bale: () => '',
  simien: () => '',
  coffee: () => `<g transform="translate(800 820)"><ellipse cx="0" cy="200" rx="560" ry="80" fill="#5a3a26"/>${Array.from({ length: 30 }, (_, i) => `<ellipse cx="${-520 + i * 36}" cy="${200 + Math.sin(i) * 20}" rx="16" ry="6" fill="#3d7a47"/>`).join('')}<path d="M-80 160 Q-120 40 -60 -60 Q-40 -90 -30 -130 L30 -130 Q40 -90 60 -60 Q120 40 80 160Z" fill="#20150f"/><path d="M60 -40 Q170 -70 190 -150" stroke="#20150f" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-60 -10 Q-150 0 -150 80" stroke="#20150f" stroke-width="18" fill="none"/>${[220, 300, 380].map((x) => `<path d="M${x} 170 h50 l-8 32 h-34Z" fill="#f1e8d6"/>`).join('')}<path d="M195 -170 q-20 -50 10 -90 q30 -40 0 -90" stroke="#fff" stroke-width="10" opacity=".25" fill="none"/></g>`,
  gelada: () => `<g fill="#3a2b1f" transform="translate(980 900)"><ellipse cx="0" cy="-60" rx="90" ry="70"/><circle cx="-70" cy="-140" r="48"/><ellipse cx="-50" cy="-150" rx="70" ry="58" fill="#5b4330"/><circle cx="-80" cy="-132" r="30" fill="#3a2b1f"/><path d="M-40 -100 l14 30 l14 -30Z" fill="#b5413a"/><path d="M80 -30 Q160 20 140 90" stroke="#3a2b1f" stroke-width="16" fill="none"/></g>`,
  guides: () => `<g fill="#1f2a22">${[[620, 1], [800, 1.15], [990, 0.95]].map(([x, s]) => `<g transform="translate(${x} 900) scale(${s})"><circle cx="0" cy="-250" r="26"/><path d="M-40 -220 Q0 -232 40 -220 L56 -90 L30 -90 L24 0 L6 0 L0 -80 L-6 0 L-24 0 L-30 -90 L-56 -90Z"/><path d="M50 -210 L80 10" stroke="#1f2a22" stroke-width="6"/></g>`).join('')}<path d="M590 650 Q800 610 1010 650 L1010 690 Q800 650 590 690Z" fill="#e0c068" opacity=".0"/></g>`,
  timkat: () => `<g>${Array.from({ length: 18 }, (_, i) => `<g transform="translate(${80 + i * 88} ${940 + (i % 3) * 18})"><path d="M-26 0 L-18 -150 Q0 -170 18 -150 L26 0Z" fill="#f6f1e3"/><circle cx="0" cy="-168" r="16" fill="#3a2b1f"/></g>`).join('')}${[480, 1120].map((x) => `<g transform="translate(${x} 760)"><path d="M0 0 L0 120" stroke="#6b4a2a" stroke-width="5"/><path d="M-80 0 Q0 -70 80 0Z" fill="#b8322c"/><path d="M-80 0 h160 v10 h-160z" fill="#e0b44a"/></g>`).join('')}</g>`,
  injera: () => `<g transform="translate(800 640)"><ellipse cx="0" cy="120" rx="620" ry="210" fill="#6f4a2c"/><ellipse cx="0" cy="100" rx="560" ry="180" fill="#d7c39c"/>${Array.from({ length: 140 }, (_, i) => `<circle cx="${Math.cos(i * 2.4) * (i * 3.6)}" cy="${100 + Math.sin(i * 2.4) * (i * 1.15)}" r="3" fill="#b9a27b"/>`).join('')}${[[-260, 40, '#b3401f'], [-60, -10, '#d9a339'], [160, 50, '#4f7a37'], [-120, 170, '#8a3b1d'], [290, 150, '#e0c16a'], [40, 120, '#c1592a']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="90" ry="40" fill="${c}"/>`).join('')}</g>`,
  village: () => `<g>${[[420, 900, 1], [760, 940, 1.3], [1180, 910, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-110" width="180" height="110" fill="#b48a5c"/><path d="M-120 -100 L0 -230 L120 -100Z" fill="#8a6b3c"/><rect x="-20" y="-70" width="40" height="70" fill="#3c2a1b"/></g>`).join('')}<path d="M0 1000 Q800 940 1600 1010 L1600 1067 L0 1067Z" fill="#5d7a45"/></g>`,
};

const SCENES = {
  'simien-mountains': { sky: 'dawn', land: 'highland', kind: 'amba', sun: [1180, 330, 46, '#fff1cf'], birds: true },
  lalibela: { sky: 'dusk', land: 'stone', motif: 'lalibela', sun: [1260, 280, 40, '#ffe6b8'] },
  'danakil-depression': { sky: 'heat', land: 'arid', motif: 'danakil', sun: [400, 230, 60, '#fffbe8'], layers: 3 },
  'lake-tana': { sky: 'dawn', land: 'green', motif: 'tana', water: [720, '#9cc2bf', '#4e7f7c'], sun: [520, 420, 38, '#fff3d6'], layers: 2 },
  'bale-mountains': { sky: 'mist', land: 'green', extra: (_r) => [140, 360, 1280, 1440].map((x, i) => lobelia(x, 1067, 1.5 + i * 0.2, '#253b26')).join(''), birds: true },
  'addis-ababa': { sky: 'dusk', land: 'highland', motif: 'addis', sun: [360, 360, 36, '#ffe2b0'], layers: 2 },
  gondar: { sky: 'day', land: 'green', motif: 'gondar', sun: [1300, 260, 34, '#fffdf2'], layers: 3 },
  axum: { sky: 'dawn', land: 'stone', motif: 'axum', sun: [420, 360, 44, '#fff0cc'], layers: 2 },
  harar: { sky: 'heat', land: 'stone', motif: 'harar', sun: [1250, 260, 40, '#fffaf0'], layers: 2 },
  'omo-valley': { sky: 'dusk', land: 'green', motif: 'omo', sun: [800, 500, 70, '#ffcf8a'], layers: 3 },
  'rift-valley': { sky: 'dawn', land: 'green', motif: 'rift', sun: [1180, 470, 40, '#fff0cc'], layers: 2, extra: () => acacia(260, 1067, 2.2, '#22301f') },
  'awash-national-park': { sky: 'heat', land: 'arid', sun: [1200, 380, 50, '#fff6dc'], layers: 3, extra: () => acacia(380, 1000, 2.8, '#3b2a18') + acacia(1180, 980, 1.8, '#3b2a18') + acacia(900, 940, 1.1, '#5a4024') },
  'coffee-ceremony': { sky: 'night', land: 'dusk', motif: 'coffee', layers: 1, glow: '#f0b35a' },
  gelada: { sky: 'mist', land: 'highland', kind: 'amba', motif: 'gelada', layers: 4 },
  'guides-highlands': { sky: 'dawn', land: 'highland', kind: 'amba', motif: 'guides', sun: [1240, 300, 40, '#fff1cf'] },
  timkat: { sky: 'day', land: 'stone', motif: 'timkat', sun: [1240, 240, 36, '#fffdf2'], layers: 2 },
  'blue-nile-falls': { sky: 'mist', land: 'green', motif: 'waterfall', layers: 4, birds: true },
  'injera-food': { sky: 'night', land: 'dusk', motif: 'injera', layers: 0, glow: '#e8a65a' },
  'highland-village': { sky: 'dawn', land: 'green', motif: 'village', sun: [1150, 330, 44, '#fff1cf'], layers: 3 },
};

function scene(name, spec) {
  const rand = rng(hash(name));
  const palette = LAYERS[spec.land].slice(0, spec.layers ?? 5);
  const parts = [
    `<defs>${sky(PAL[spec.sky], 'sky')}<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${hash(name) % 100}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/></filter><radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>${spec.glow ? `<radialGradient id="glow" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="${spec.glow}" stop-opacity=".55"/><stop offset="1" stop-color="${spec.glow}" stop-opacity="0"/></radialGradient>` : ''}</defs>`,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>`,
    spec.sun ? sun(...spec.sun) : '',
    spec.glow ? `<rect width="${W}" height="${H}" fill="url(#glow)"/>` : '',
    spec.birds ? birds(rand, '#2b2b2b') : '',
    mountains(rand, palette, spec.kind),
    spec.water ? water(...spec.water) : '',
    spec.motif ? MOTIF[spec.motif]() : '',
    spec.extra ? spec.extra(rand) : '',
    `<rect width="${W}" height="${H}" fill="url(#vig)"/>`,
    `<rect width="${W}" height="${H}" filter="url(#grain)"/>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`;
}

for (const [name, spec] of Object.entries(SCENES)) {
  const svg = Buffer.from(scene(name, spec));
  await sharp(svg).webp({ quality: 82 }).toFile(join(OUT, `${name}.webp`));
  if (process.argv.includes('--frames')) {
    mkdirSync(join(root, '.media-frames'), { recursive: true });
    await sharp(svg).resize(1920, 1280).png().toFile(join(root, '.media-frames', `${name}.png`));
  }
  console.log('wrote', name);
}

// Social sharing image: the Simien scene with the brand mark.
const og = scene('simien-mountains', SCENES['simien-mountains']).replace(
  '</svg>',
  `<rect width="${W}" height="${H}" fill="#0d1a13" opacity=".35"/><text x="800" y="560" text-anchor="middle" font-family="Georgia, serif" font-size="120" fill="#f4ecd8">New Light</text><text x="800" y="650" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" letter-spacing="14" font-size="34" fill="#e0c068">TOUR AND TRAVEL · ETHIOPIA</text></svg>`,
);
await sharp(Buffer.from(og)).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 84 }).toFile(join(OUT, 'og-default.jpg'));
writeFileSync(join(OUT, '.generated'), 'Illustrated placeholders generated by scripts/generate-placeholder-media.mjs\n');
console.log('done');
