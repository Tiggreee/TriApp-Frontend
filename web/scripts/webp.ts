import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Plugin } from 'vite';

// The capybara art is kept as PNG; the app ships WebP copies made here.
export function webpArt(dir: string): Plugin {
  return {
    name: 'webp-art',
    async buildStart() {
      const pngs = (await readdir(dir)).filter((f) => f.endsWith('.png'));
      await Promise.all(
        pngs.map(async (file) => {
          const source = join(dir, file);
          const target = source.replace(/\.png$/, '.webp');
          const [from, to] = await Promise.all([stat(source), stat(target).catch(() => null)]);
          if (to && to.mtimeMs >= from.mtimeMs) return;
          await sharp(source).webp({ quality: 90, alphaQuality: 100 }).toFile(target);
        }),
      );
    },
  };
}
