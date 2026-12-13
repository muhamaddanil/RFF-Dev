/**
 * Membuat gambar ilustrasi sementara (placeholder) di src/assets/uploads/.
 * Jalankan sekali: `node scripts/generate-placeholders.mjs`
 * Gambar ini hanya contoh — ganti dengan foto asli lewat admin (/admin).
 * File yang sudah ada TIDAK akan ditimpa (kecuali dengan flag --force).
 */
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const outDir = fileURLToPath(new URL('../src/assets/uploads/', import.meta.url));
mkdirSync(outDir, { recursive: true });
const force = process.argv.includes('--force');

const C = { purple: '#6B21A8', violet: '#A855F7', gold: '#F59E0B', cream: '#FAF7F2', green: '#4D7C0F', leaf: '#65A30D', red: '#DC2626', orange: '#EA580C', brown: '#92400E', ink: '#1F1A2E' };

function chicken(x, y, s = 1, { body = '#B45309', wing = '#78350F', tail = '#1F2937', rooster = true, flip = false } = {}) {
  const t = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  const tailSvg = rooster
    ? `<path d="M-60 -10 C-120 -90 -150 -60 -140 0 C-130 -40 -100 -40 -80 10Z" fill="${tail}"/>
       <path d="M-60 0 C-110 -120 -170 -40 -150 20 C-130 -20 -100 -10 -75 20Z" fill="#047857"/>
       <path d="M-55 5 C-90 -60 -130 -20 -120 30 C-100 0 -80 10 -65 25Z" fill="${tail}" opacity=".85"/>`
    : `<path d="M-60 0 C-95 -45 -110 -20 -100 15 C-90 0 -75 5 -65 20Z" fill="${wing}"/>`;
  const comb = rooster
    ? `<circle cx="52" cy="-88" r="11" fill="${C.red}"/><circle cx="66" cy="-92" r="12" fill="${C.red}"/><circle cx="80" cy="-86" r="10" fill="${C.red}"/>`
    : `<circle cx="62" cy="-86" r="7" fill="${C.red}"/><circle cx="72" cy="-86" r="6" fill="${C.red}"/>`;
  return `<g transform="${t}">
    <line x1="-12" y1="40" x2="-18" y2="95" stroke="${C.orange}" stroke-width="7" stroke-linecap="round"/>
    <line x1="18" y1="40" x2="22" y2="95" stroke="${C.orange}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-30 95 h24 M10 95 h26" stroke="${C.orange}" stroke-width="6" stroke-linecap="round"/>
    ${tailSvg}
    <ellipse cx="0" cy="10" rx="75" ry="55" fill="${body}"/>
    <path d="M35 -10 C40 -60 55 -80 70 -78 C95 -76 100 -50 85 -30 C75 -10 60 10 40 20Z" fill="${body}"/>
    ${comb}
    <circle cx="70" cy="-62" r="26" fill="${body}"/>
    <path d="M93 -66 L114 -58 L93 -52Z" fill="${C.gold}"/>
    <ellipse cx="90" cy="-42" rx="7" ry="11" fill="${C.red}"/>
    <circle cx="78" cy="-68" r="5" fill="${C.ink}"/><circle cx="79.5" cy="-69.5" r="1.6" fill="#fff"/>
    <ellipse cx="-8" cy="12" rx="45" ry="28" fill="${wing}" transform="rotate(-12 -8 12)"/>
  </g>`;
}

const sky = (w, h, a = '#EDE4F7', b = C.cream) => `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
  <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#84CC16"/><stop offset="1" stop-color="${C.green}"/></linearGradient>
  <linearGradient id="brand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.purple}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs><rect width="${w}" height="${h}" fill="url(#sky)"/>`;

const ground = (w, h, y) => `<path d="M0 ${y} C ${w * 0.25} ${y - 60} ${w * 0.6} ${y + 40} ${w} ${y - 30} V ${h} H 0Z" fill="url(#hill)"/>
  <path d="M0 ${y + 50} C ${w * 0.3} ${y + 10} ${w * 0.7} ${y + 90} ${w} ${y + 40} V ${h} H 0Z" fill="${C.green}" opacity=".55"/>`;

const grass = (w, y) => Array.from({ length: 28 }, (_, i) => {
  const x = (i * w) / 27 + ((i * 37) % 23);
  return `<path d="M${x} ${y} q4 -22 8 0 q4 -16 8 0" stroke="#3F6212" stroke-width="3" fill="none"/>`;
}).join('');

const label = (w, h, text = 'Foto contoh — ganti dari admin') =>
  `<g><rect x="${w - 330}" y="${h - 56}" width="310" height="36" rx="18" fill="#000" opacity=".35"/>
   <text x="${w - 175}" y="${h - 32}" font-family="Helvetica, Arial, sans-serif" font-size="17" fill="#fff" text-anchor="middle">${text}</text></g>`;

const barn = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="0" y="60" width="260" height="170" fill="#7E22CE"/>
  <path d="M-20 70 L130 -30 L280 70Z" fill="${C.purple}"/>
  <rect x="95" y="130" width="70" height="100" fill="${C.cream}"/>
  <path d="M95 130 L165 230 M165 130 L95 230" stroke="${C.purple}" stroke-width="6"/>
  <rect x="30" y="95" width="40" height="34" fill="${C.cream}"/><rect x="190" y="95" width="40" height="34" fill="${C.cream}"/>
  <text x="130" y="48" font-family="Georgia, serif" font-weight="bold" font-size="34" fill="${C.gold}" text-anchor="middle">RFF</text>
</g>`;

const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.gold}"/>`;

const fence = (w, y) => `<g stroke="#A16207" stroke-width="8">${Array.from({ length: 14 }, (_, i) => `<line x1="${i * (w / 13)}" y1="${y}" x2="${i * (w / 13)}" y2="${y + 80}"/>`).join('')}<line x1="0" y1="${y + 20}" x2="${w}" y2="${y + 20}"/><line x1="0" y1="${y + 55}" x2="${w}" y2="${y + 55}"/></g>`;

const plate = (cx, cy, r) => `<ellipse cx="${cx}" cy="${cy + 18}" rx="${r * 1.05}" ry="${r * 0.42}" fill="#000" opacity=".12"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.42}" fill="#fff"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.75}" ry="${r * 0.3}" fill="#F1F5F9"/>`;

const rawChicken = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <ellipse cx="0" cy="0" rx="120" ry="78" fill="#FBCFB0"/>
  <ellipse cx="-20" cy="-18" rx="70" ry="38" fill="#FDE0C8"/>
  <path d="M80 20 C140 10 170 40 150 70 C135 90 100 70 85 50Z" fill="#F9B99A"/>
  <path d="M-80 20 C-140 10 -170 40 -150 70 C-135 90 -100 70 -85 50Z" fill="#F9B99A"/>
  <circle cx="160" cy="72" r="13" fill="#FDE0C8"/><circle cx="-160" cy="72" r="13" fill="#FDE0C8"/>
</g>`;

const herbs = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="26" ry="12" fill="${C.leaf}" transform="rotate(-30)"/><ellipse cx="30" cy="8" rx="24" ry="10" fill="#4D7C0F" transform="rotate(20 30 8)"/><circle cx="55" cy="-10" r="10" fill="${C.red}"/></g>`;

function product(kind, w = 1200, h = 900) {
  const bgTop = { jantan: '#EDE4F7', betina: '#F3E8FF', jpotong: '#FEF3C7', bpotong: '#FFF7ED', parende: '#FEF9C3', madu: '#FFFBEB', telur: '#F5F3FF' }[kind];
  let art = '';
  if (kind === 'jantan') art = ground(w, h, 690) + grass(w, 700) + chicken(600, 520, 2.6, { body: '#B45309', wing: '#7C2D12' });
  if (kind === 'betina') art = ground(w, h, 690) + grass(w, 700) + chicken(600, 540, 2.5, { body: '#D97706', wing: '#92400E', rooster: false });
  if (kind === 'jpotong' || kind === 'bpotong') art = `<rect y="${h * 0.62}" width="${w}" height="${h}" fill="#D6B98C"/>` + plate(600, 600, 380) + rawChicken(600, 540, kind === 'jpotong' ? 1.7 : 1.5) + herbs(300, 690) + herbs(860, 700);
  if (kind === 'parende') art = `<rect y="${h * 0.62}" width="${w}" height="${h}" fill="#C08A5B"/>
    <ellipse cx="600" cy="690" rx="400" ry="70" fill="#000" opacity=".15"/>
    <path d="M230 470 Q600 900 970 470Z" fill="${C.purple}"/><ellipse cx="600" cy="470" rx="370" ry="90" fill="#7E22CE"/>
    <ellipse cx="600" cy="470" rx="335" ry="72" fill="#EAB308"/><ellipse cx="600" cy="465" rx="300" ry="55" fill="#FACC15"/>
    <ellipse cx="520" cy="455" rx="90" ry="34" fill="#FDBA74"/><ellipse cx="680" cy="470" rx="80" ry="30" fill="#FB923C"/>
    ${herbs(430, 470)}${herbs(700, 440)}<circle cx="610" cy="490" r="14" fill="${C.red}"/>
    <path d="M520 360 q20 -50 0 -90 M600 350 q20 -60 0 -110 M680 360 q20 -50 0 -90" stroke="#fff" stroke-width="8" fill="none" opacity=".6" stroke-linecap="round"/>`;
  if (kind === 'madu') art = `<rect y="${h * 0.7}" width="${w}" height="${h}" fill="#D6B98C"/>
    <ellipse cx="600" cy="790" rx="220" ry="34" fill="#000" opacity=".15"/>
    <rect x="430" y="250" width="340" height="540" rx="60" fill="#F59E0B" opacity=".9"/>
    <rect x="455" y="320" width="290" height="440" rx="40" fill="#D97706"/>
    <rect x="490" y="170" width="220" height="100" rx="18" fill="${C.purple}"/>
    <rect x="470" y="430" width="260" height="160" rx="16" fill="${C.cream}"/>
    <text x="600" y="505" font-family="Georgia, serif" font-weight="bold" font-size="56" fill="${C.purple}" text-anchor="middle">MADU</text>
    <text x="600" y="555" font-family="Helvetica, Arial" font-size="26" fill="${C.ink}" text-anchor="middle">RFF Kendari</text>
    <ellipse cx="520" cy="350" rx="18" ry="60" fill="#fff" opacity=".35"/>`;
  if (kind === 'telur') art = `<rect y="${h * 0.6}" width="${w}" height="${h}" fill="#D6B98C"/>
    <rect x="200" y="560" width="800" height="200" rx="30" fill="#A8A29E"/>
    ${Array.from({ length: 10 }, (_, i) => { const cx = 270 + (i % 5) * 165; const cy = i < 5 ? 560 : 680; return `<ellipse cx="${cx}" cy="${cy}" rx="62" ry="80" fill="${i % 3 ? '#E7C9A0' : '#D9B48A'}"/><ellipse cx="${cx - 18}" cy="${cy - 28}" rx="14" ry="24" fill="#fff" opacity=".4"/>`; }).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${sky(w, h, bgTop, C.cream)}${sun(1000, 170, 70)}${art}${label(w, h)}</svg>`;
}

function farm(w, h, variant = 0) {
  const chickens = [
    chicken(w * 0.62, h * 0.68, 1.6),
    chicken(w * 0.82, h * 0.74, 1.3, { body: '#D97706', wing: '#92400E', rooster: false, flip: true }),
    chicken(w * 0.42, h * 0.8, 1.1, { body: '#78350F', wing: '#451A03', rooster: false }),
  ];
  const scenes = [
    barn(w * 0.08, h * 0.36, 1.4) + fence(w, h * 0.72) + chickens.join(''),
    chickens.join('') + chicken(w * 0.2, h * 0.75, 1.2, { body: '#B45309', wing: '#7C2D12', flip: true }),
    barn(w * 0.55, h * 0.35, 1.2) + chicken(w * 0.25, h * 0.72, 1.5) + `<ellipse cx="${w * 0.45}" cy="${h * 0.9}" rx="120" ry="25" fill="#CA8A04"/>`,
    `<rect x="${w * 0.25}" y="${h * 0.55}" width="${w * 0.5}" height="${h * 0.3}" rx="30" fill="#A16207"/>` + Array.from({ length: 6 }, (_, i) => `<ellipse cx="${w * 0.32 + i * w * 0.075}" cy="${h * 0.58}" rx="36" ry="46" fill="#E7C9A0"/>`).join(''),
    `<rect y="${h * 0.6}" width="${w}" height="${h}" fill="#D6B98C"/>` + plate(w * 0.32, h * 0.72, 220) + rawChicken(w * 0.32, h * 0.68, 0.9) + plate(w * 0.7, h * 0.72, 220) + rawChicken(w * 0.7, h * 0.68, 0.9),
    `<rect y="${h * 0.6}" width="${w}" height="${h}" fill="#C08A5B"/><path d="M${w * 0.25} ${h * 0.5} Q${w * 0.5} ${h * 1.05} ${w * 0.75} ${h * 0.5}Z" fill="${C.purple}"/><ellipse cx="${w * 0.5}" cy="${h * 0.5}" rx="${w * 0.25}" ry="60" fill="#FACC15"/><ellipse cx="${w * 0.46}" cy="${h * 0.49}" rx="70" ry="26" fill="#FB923C"/>${herbs(w * 0.55, h * 0.48)}`,
  ];
  const base = variant >= 3 ? '' : ground(w, h, h * 0.68) + grass(w, h * 0.7);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${sky(w, h)}${variant < 3 ? sun(w * 0.85, h * 0.18, 60) : ''}${base}${scenes[variant]}${label(w, h)}</svg>`;
}

function og(w = 1200, h = 630) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${sky(w, h)}
    <rect width="${w}" height="${h}" fill="url(#brand)"/>
    <circle cx="980" cy="120" r="240" fill="#fff" opacity=".07"/><circle cx="1100" cy="560" r="200" fill="${C.gold}" opacity=".15"/>
    <text x="70" y="150" font-family="Georgia, serif" font-weight="bold" font-size="92" fill="${C.gold}">RFF</text>
    <text x="70" y="215" font-family="Helvetica, Arial" font-weight="bold" font-size="40" fill="#fff">Radhwa Family Farm</text>
    <text x="70" y="330" font-family="Georgia, serif" font-weight="bold" font-size="58" fill="#fff">Ayam Kampung Asli</text>
    <text x="70" y="400" font-family="Georgia, serif" font-weight="bold" font-size="58" fill="#fff">Sehat &amp; Segar</text>
    <text x="70" y="470" font-family="Helvetica, Arial" font-size="32" fill="#F3E8FF">Lepo-Lepo, Kendari · Pesan via WhatsApp</text>
    <rect x="70" y="510" width="330" height="62" rx="31" fill="${C.gold}"/>
    <text x="235" y="551" font-family="Helvetica, Arial" font-weight="bold" font-size="28" fill="${C.ink}" text-anchor="middle">0811-4000-2003</text>
    ${chicken(930, 400, 1.9)}
  </svg>`;
}

const jobs = {
  'hero.jpg': farm(1600, 1200, 1),
  'tentang.jpg': farm(1200, 900, 0),
  'og-default.jpg': og(),
  'produk-ayam-jantan.jpg': product('jantan'),
  'produk-ayam-betina.jpg': product('betina'),
  'produk-ayam-jantan-potong.jpg': product('jpotong'),
  'produk-ayam-betina-potong.jpg': product('bpotong'),
  'produk-ayam-parende.jpg': product('parende'),
  'produk-madu.jpg': product('madu'),
  'produk-telur.jpg': product('telur'),
  ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`galeri-${i + 1}.jpg`, farm(1200, 900, i)])),
};

for (const [name, svg] of Object.entries(jobs)) {
  const file = outDir + name;
  if (existsSync(file) && !force) { console.log('lewati (sudah ada):', name); continue; }
  await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
  console.log('dibuat:', name);
}
