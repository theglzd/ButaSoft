/**
 * Builds the logo kit in /brand from the master SVGs in client/public/brand.
 * Run with: npm run brand
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { random } from '../client/src/utils/tiles.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'brand');
const C = { ink: '#0B0C14', bone: '#EFE9DD', kermes: '#FF4B3E', indigo: '#1B2150', white: '#FFFFFF', black: '#000000' };

/** Each lockup's own artwork: size in units, and a function that paints it in two colours. */
async function lockup(file) {
  const svg = await readFile(join(ROOT, 'client/public/brand', file), 'utf8');
  const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const inner = svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
  return { w: +w, h: +h, paint: (body, tip) => inner.replaceAll('#0B0C14', '@').replaceAll('#FF4B3E', tip).replaceAll('@', body) };
}
const symbol = await lockup('symbol.svg'), horizontal = await lockup('logo-primary.svg'), stacked = await lockup('logo-secondary.svg');

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const place = (art, x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
async function save(path, source, width, vector = true) {
  const file = join(OUT, path);
  await mkdir(dirname(file), { recursive: true });
  const base = +source.match(/width="([\d.]+)"/)[1];
  await sharp(Buffer.from(source), { density: Math.min(72 * (width / base), 100000), limitInputPixels: false }).resize({ width }).png({ compressionLevel: 9 }).toFile(`${file}.png`);
  if (vector) await writeFile(`${file}.svg`, source + '\n');
}

for (const dir of ['profile', 'transparent', 'overlay', 'cover']) await rm(join(OUT, dir), { recursive: true, force: true });

/* 1. Profile pictures. Networks crop them to a circle, so the mark sits on its optical centre with room around it. */
const PROFILES = { ink: [C.ink, C.bone, C.kermes], kermes: [C.kermes, C.ink, C.bone], bone: [C.bone, C.ink, C.kermes], indigo: [C.indigo, C.bone, C.kermes] };
for (const [name, [ground, body, tip]] of Object.entries(PROFILES)) {
  const u = 54, art = svg(1080, 1080, `<rect width="1080" height="1080" fill="${ground}"/>${place(symbol.paint(body, tip), 540 - 3.45 * u, 540 - 6.35 * u, u)}`);
  await save(`profile/butasoft-profile-${name}-1080`, art, 1080, false);
  await save(`profile/butasoft-profile-${name}-2160`, art, 2160);
}

/* 2. Transparent logos, to lay over posts, photos and video. Trimmed to the artwork, with no margin. */
const INKS = { 'color-on-dark': [C.bone, C.kermes], 'color-on-light': [C.ink, C.kermes], white: [C.white, C.white], black: [C.black, C.black] };
for (const [shape, art, width] of [['symbol', symbol, 2000], ['horizontal', horizontal, 4000], ['stacked', stacked, 3000]])
  for (const [ink, [body, tip]] of Object.entries(INKS)) {
    const k = 100;
    await save(`transparent/butasoft-${shape}-${ink}`, svg(+(art.w * k).toFixed(0), +(art.h * k).toFixed(0), place(art.paint(body, tip), 0, 0, k)), width);
  }

/* 3. Ready overlays: a transparent sheet the size of the post with the logo already in its corner. */
for (const [size, w, h, bottom] of [['post-4x5', 1080, 1350, 72], ['square-1x1', 1080, 1080, 72], ['story-9x16', 1080, 1920, 340]])
  for (const ink of ['color-on-dark', 'color-on-light', 'white']) {
    const k = 8.2;
    await save(`overlay/butasoft-${size}-${ink}`, svg(w, h, place(horizontal.paint(...INKS[ink]), 72, h - bottom - horizontal.h * k, k)), w * 2, false);
  }

/* 4. Page covers. The logo stays inside the area every device shows; the woven board may be cropped. */
function board(seed, x, y, cell, cols, rows) {
  const r = random(seed), hc = Math.ceil(cols / 2), hr = Math.ceil(rows / 2);
  const q = Array.from({ length: hc * hr }, () => [Math.floor(r() * 4), r()]);
  let out = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let [turn, tone] = q[Math.min(j, rows - 1 - j) * hc + Math.min(i, cols - 1 - i)];
    if (i >= hc) turn = 3 - turn;
    if (j >= hr) turn ^= 1;
    const fill = tone > 0.74 ? C.kermes : tone > 0.45 ? '#2B2D3C' : C.bone;
    out += `<path fill="${fill}" stroke="${fill}" stroke-width=".02" d="M0 0A1 1 0 0 1 1 1H0Z" transform="translate(${x + i * cell} ${y + j * cell}) scale(${cell}) rotate(${turn * 90} .5 .5)"/>`;
  }
  return out;
}
const cover = (w, h, logo, tiles) => svg(w, h, `<rect width="${w}" height="${h}" fill="${C.ink}"/>${tiles}${place(horizontal.paint(C.bone, C.kermes), logo[0], logo[1] - (horizontal.h * logo[2]) / 2, logo[2])}`);
const COVERS = [
  // LinkedIn and Facebook lay the profile picture over the lower left, so their logos sit further right.
  ['linkedin-company-1128x191', 1128, 191, [330, 95, 7.2], board('cover', 746, 0, 191 / 4, 8, 4), 2],
  ['facebook-851x315', 851, 315, [250, 140, 6.4], board('cover', 851 - 315 * 0.8, 0, 315 / 5, 4, 5), 2],
  ['x-1500x500', 1500, 500, [420, 230, 9.5], board('cover', 1000, 0, 125, 4, 4), 2],
  // Phones show only the middle 1235 x 338 of a YouTube banner, so the logo has a clear panel there.
  ['youtube-2560x1440', 2560, 1440, [720 + (1120 - horizontal.w * 19) / 2, 706, 19], board('butasoft', 0, 0, 160, 16, 9) + `<path fill="${C.ink}" stroke="${C.ink}" stroke-width="8" d="M640 480H1840a80 80 0 0 1 80 80V880a80 80 0 0 1-80 80H720a80 80 0 0 1-80-80Z"/>`, 1],
];
for (const [name, w, h, logo, tiles, times] of COVERS) await save(`cover/butasoft-${name}`, cover(w, h, logo, tiles), w * times, false);
console.log('Logo kit written to brand/');
