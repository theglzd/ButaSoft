/**
 * Draws the Instagram posts in brand/instagram. Needs macOS, whose browser engine takes the pictures.
 * Run with: npm run instagram -- 1         (pictures of days 1 to 6; use 2 for days 7 to 12)
 *           npm run instagram -- 1 video   (pictures and the reel)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { KNOT, KNOTS } from '../../client/src/features/weaveEngine';
import { SHAPE_PATH, weave as pattern } from '../../client/src/utils/tiles';

const HERE = import.meta.dirname, ROOT = join(HERE, '../..'), OUT = join(ROOT, 'brand/instagram');
const second = process.argv[2] === '2', video = process.argv.includes('video');
const NAMES: Record<string, string> = second
  ? { reel: '7-reel-ortuk', form: '9-uc-sehv', error: '10-iki-cumle', button: '11-birce-duyme', walls: '12-telefon-fonu' }
  : { reel: '1-reel-ortuk', files: '3-hansi-fayl', concept: '4-numune-konsepsiya', puzzle: '5-tapmaca', ask: '6-dord-sual' };
for (let i = 1; i <= 7; i++) NAMES[`${second ? 'word' : 'layers'}-${i}`] = `${second ? '8-luget' : '2-karusel'}-${i}`;

/* The site's own weave, split by layer and row, for the page to animate. */
const n = (v: number) => +v.toFixed(3);
const weave = Array.from({ length: 5 }, (_, layer) => {
  const rows = new Map<number, Map<string, string>>();
  for (const k of KNOTS) if (k.layer === layer) {
    const dyes = rows.get(k.row) ?? rows.set(k.row, new Map()).get(k.row)!;
    dyes.set(k.dye, `${dyes.get(k.dye) ?? ''}M${n(k.x + 4 - KNOT / 2)} ${n(k.y + 6 - KNOT / 2)}h${n(KNOT)}v${n(KNOT)}h-${n(KNOT)}z`);
  }
  return [...rows].map(([row, dyes]) => [row, [...dyes]]);
});
writeFileSync(join(HERE, 'weave.js'), `const WEAVE = ${JSON.stringify(weave)};\n`);

const tmp = mkdtempSync(join(tmpdir(), 'butasoft-ig-'));
mkdirSync(OUT, { recursive: true });

/* Phone wallpapers. The rows behind the lock screen clock stay empty. */
if (second) for (const [name, ground, tones] of [['gece', '#0B0C14', ['#EFE9DD', '#FF4B3E', '#3D4FD8']], ['qirmiz', '#FF4B3E', ['#0B0C14', '#EFE9DD', '#B3261E']], ['sumuk', '#EFE9DD', ['#0B0C14', '#FF4B3E', '#3D4FD8']]] as const) {
  const cols = 6, rows = 13, cell = 215;
  const tiles = pattern(`fon-${name}`, cols, rows, 0.86).map((t, i) => { const y = Math.floor(i / cols); return y >= 1 && y <= 3 ? '' : `<path fill="${tones[t.tone]}" d="${SHAPE_PATH[t.shape]}" transform="translate(${(i % cols) * cell} ${y * cell}) scale(${cell / 4}) rotate(${t.turn * 90} 2 2)"/>`; }).join('');
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1290" height="2796"><rect width="1290" height="2796" fill="${ground}"/>${tiles}</svg>`)).png({ compressionLevel: 9 }).toFile(join(OUT, `12-fon-${name}.png`));
}
execFileSync('swiftc', ['-o', join(tmp, 'render'), join(HERE, 'render.swift')], { stdio: ['ignore', 'ignore', 'inherit'] });
execFileSync(join(tmp, 'render'), [join(HERE, second ? 'posts-2.html' : 'posts.html'), ROOT, tmp, Object.keys(NAMES).join(','), video ? 'video' : 'pictures', second ? '11' : '9.3'], { stdio: 'inherit' });
for (const [id, name] of Object.entries(NAMES)) await sharp(join(tmp, `${id}.png`)).resize({ width: 1080 }).toColourspace('srgb').png({ compressionLevel: 9 }).toFile(join(OUT, `${name}.png`));
if (readdirSync(tmp).includes('reel.mp4')) renameSync(join(tmp, 'reel.mp4'), join(OUT, second ? '7-reel.mp4' : '1-reel.mp4'));
rmSync(tmp, { recursive: true });
