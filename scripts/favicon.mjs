/**
 * Builds favicon.ico and favicon-96.png from client/public/favicon.svg.
 * Older browsers, Safari and many crawlers do not use the SVG.
 * Run with: npm run favicon
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const at = (name) => fileURLToPath(new URL(`../client/public/${name}`, import.meta.url));
const svg = await readFile(at('favicon.svg'));
const png = (size) => sharp(svg, { density: 3 * size }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const sizes = [16, 32, 48], images = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(sizes[i], entry);
  header.writeUInt8(sizes[i], entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile(at('favicon.ico'), Buffer.concat([header, ...images]));
await writeFile(at('favicon-96.png'), await png(96));
