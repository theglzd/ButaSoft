import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import { env, UPLOAD_PATH } from '../config/env.js';
import { Media, Page, Post, Project, SiteSettings, TeamMember } from '../models/index.js';
import { AppError, conflict, notFound } from '../utils/errors.js';

const IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const VIDEOS = ['video/mp4', 'video/webm'];
const WIDTHS = [640, 1280, 1920];
const MB = 1024 * 1024;

/** Type is decided from the bytes, never from the file name or the browser's claim. SVG is not accepted. */
export async function storeUpload(file: { buffer: Buffer; originalname: string }, userId: string) {
  const type = await fileTypeFromBuffer(file.buffer);
  const kind = type && IMAGES.includes(type.mime) ? 'image' : type && VIDEOS.includes(type.mime) ? 'video' : null;
  if (!kind || !type) throw new AppError(415, 'unsupported_file', 'Use JPG, PNG, WebP, AVIF, MP4 or WebM');
  if (file.buffer.length > (kind === 'image' ? env.MAX_IMAGE_MB : env.MAX_VIDEO_MB) * MB) throw new AppError(413, 'file_too_large', 'File is too large');

  await mkdir(UPLOAD_PATH, { recursive: true });
  const id = randomUUID();
  // Browsers send multipart file names as UTF-8 bytes; multer reads them as latin1.
  const name = path.parse(Buffer.from(file.originalname, 'latin1').toString('utf8')).name.slice(0, 120) || id;

  if (kind === 'video') {
    const url = `/uploads/${id}.${type.ext}`;
    await writeFile(path.join(UPLOAD_PATH, `${id}.${type.ext}`), file.buffer);
    return Media.create({ kind, name, url, mime: type.mime, size: file.buffer.length, uploadedBy: userId });
  }

  let meta: { width: number; height: number };
  const variants: { width: number; url: string }[] = [];
  let size = 0;
  try {
    // Re-encoding drops EXIF (including GPS) and anything smuggled in after the image data.
    const base = sharp(file.buffer, { limitInputPixels: 60_000_000 }).rotate();
    const { info } = await base.clone().toBuffer({ resolveWithObject: true });
    meta = info;
    const widths = [...new Set(WIDTHS.map((w) => Math.min(w, info.width)))];
    for (const width of widths) {
      const out = await base.clone().resize({ width }).webp({ quality: 80 }).toFile(path.join(UPLOAD_PATH, `${id}-${width}.webp`));
      size += out.size;
      variants.push({ width, url: `/uploads/${id}-${width}.webp` });
    }
  } catch {
    throw new AppError(415, 'unsupported_file', 'The image could not be read');
  }
  return Media.create({ kind, name, url: variants.at(-1)!.url, variants, mime: 'image/webp', size, width: meta.width, height: meta.height, uploadedBy: userId });
}

export async function deleteMedia(id: string) {
  const doc = await Media.findById(id);
  if (!doc) throw notFound('Media');
  const uses = await Promise.all([
    Project.countDocuments({ $or: [{ cover: id }, { gallery: id }] }), Post.countDocuments({ cover: id }), TeamMember.countDocuments({ photo: id }),
    Page.countDocuments({ ogImage: id }), SiteSettings.countDocuments({ ogImage: id }),
  ]);
  const n = uses.reduce((a, b) => a + b, 0);
  if (n) throw conflict('in_use', `Still used in ${n} place(s)`);
  await doc.deleteOne();
  const urls = new Set([doc.url, ...doc.variants.map((v) => v.url!)]);
  await Promise.all([...urls].map((u) => rm(path.join(UPLOAD_PATH, path.basename(u)), { force: true })));
}
