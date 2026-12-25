/**
 * Draws the Instagram posts in brand/instagram. Needs macOS, whose browser engine takes the pictures.
 * Run with: npm run instagram            (pictures)
 *           npm run instagram -- video   (pictures and the reel, about a minute longer)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { KNOT, KNOTS } from '../../client/src/features/weaveEngine';

const HERE = import.meta.dirname, ROOT = join(HERE, '../..'), OUT = join(ROOT, 'brand/instagram');
const NAMES: Record<string, string> = { reel: '1-reel-ortuk', files: '3-hansi-fayl', concept: '4-numune-konsepsiya', puzzle: '5-tapmaca', ask: '6-dord-sual' };
for (let i = 1; i <= 7; i++) NAMES[`layers-${i}`] = `2-karusel-${i}`;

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
execFileSync('swiftc', ['-o', join(tmp, 'render'), join(HERE, 'render.swift')], { stdio: ['ignore', 'ignore', 'inherit'] });
execFileSync(join(tmp, 'render'), [join(HERE, 'posts.html'), ROOT, tmp, Object.keys(NAMES).join(','), process.argv[2] ?? 'pictures'], { stdio: 'inherit' });
for (const [id, name] of Object.entries(NAMES)) await sharp(join(tmp, `${id}.png`)).resize({ width: 1080 }).toColourspace('srgb').png({ compressionLevel: 9 }).toFile(join(OUT, `${name}.png`));
if (readdirSync(tmp).includes('reel.mp4')) renameSync(join(tmp, 'reel.mp4'), join(OUT, '1-reel.mp4'));
rmSync(tmp, { recursive: true });
