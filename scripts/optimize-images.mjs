import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const imagesDir = resolve(__dirname, '../public/images');

const tasks = [
  {
    input: 'hero-white-coat-dark.png',
    output: 'hero-white-coat-dark.webp',
    description: 'White coat portrait (WebP, max 900px wide)',
    transform: (img) =>
      img
        .resize({ width: 900, withoutEnlargement: true })
        .webp({ quality: 82, effort: 6 })
  },
  {
    input: 'executive-navy-suit.jpg',
    output: 'executive-navy-suit.webp',
    description: 'Hero & executive portrait (WebP, max 800px wide)',
    transform: (img) =>
      img
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 82, effort: 6 })
  },
  {
    input: 'executive-navy-suit.jpg',
    output: 'executive-navy-suit-avatar.webp',
    description: 'Navbar circular avatar (WebP, 96x96 top-cropped 2x retina)',
    transform: (img) =>
      img
        .resize(96, 96, { fit: 'cover', position: 'top' })
        .webp({ quality: 84, effort: 6 })
  },
  {
    input: 'clinical-corridor-white-coat.jpg',
    output: 'og-clinical-corridor.jpg',
    description: 'OpenGraph social preview (JPEG, 1200x630 top-cropped)',
    transform: (img) =>
      img
        .resize(1200, 630, { fit: 'cover', position: 'top' })
        .jpeg({ quality: 82, progressive: true, mozjpeg: true })
  },
  {
    input: 'app-screen-1.jpeg',
    output: 'app-screen-1.webp',
    description: 'Live app screen 1 — 3-Second Clarity Patient Entry (WebP, 540px wide)',
    transform: (img) =>
      img
        .resize({ width: 540, withoutEnlargement: true })
        .webp({ quality: 84, effort: 6 })
  },
  {
    input: 'app-screen-2.jpeg',
    output: 'app-screen-2.webp',
    description: 'Live app screen 2 — 3-Branch Triage & Voice/Sundanese Intake (WebP, 540px wide)',
    transform: (img) =>
      img
        .resize({ width: 540, withoutEnlargement: true })
        .webp({ quality: 84, effort: 6 })
  },
  {
    input: 'app-screen-3.jpeg',
    output: 'app-screen-3.webp',
    description: 'Live app screen 3 — Auto GPS Radius & Zone Estimator (WebP, 540px wide)',
    transform: (img) =>
      img
        .resize({ width: 540, withoutEnlargement: true })
        .webp({ quality: 84, effort: 6 })
  }
];

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function run() {
  console.log('Optimizing images in public/images/ (originals remain untouched)...\n');

  const results = [];

  for (const task of tasks) {
    const inputPath = resolve(imagesDir, task.input);
    const outputPath = resolve(imagesDir, task.output);

    const inputStat = await stat(inputPath);
    const pipeline = task.transform(sharp(inputPath));
    const info = await pipeline.toFile(outputPath);

    const savedPct = (((inputStat.size - info.size) / inputStat.size) * 100).toFixed(1);

    results.push({
      output: task.output,
      dimensions: `${info.width}x${info.height}`,
      original: formatKB(inputStat.size),
      optimized: formatKB(info.size),
      reduction: `-${savedPct}%`
    });
  }

  console.table(results);
  console.log('\nDone. All original files preserved.');
}

run().catch((err) => {
  console.error('Image optimization failed:', err);
  process.exit(1);
});
