import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import subsetFont from 'subset-font';

/*
 * Noto Sans TC (the site's own CJK face) for share images, in real weights.
 * @fontsource-variable/noto-sans-tc ships ~110 variable woff2 chunks split by unicode-range;
 * satori reads neither woff2 nor variable fonts. Each chunk a card needs is pinned to a static
 * weight and converted to TrueType on first use, then cached for the rest of the build.
 * Satori does not fall back between fonts sharing a name, so every chunk gets its own family
 * name and `notoFamily` lists them all.
 */

const dir = join(process.cwd(), 'node_modules/@fontsource-variable/noto-sans-tc');

type Face = { name: string; file: string; ranges: [number, number][] };

const faces: Face[] = [...readFileSync(join(dir, 'index.css'), 'utf8')
  .matchAll(/url\(\.\/(files\/[^)]+)\)[\s\S]*?unicode-range:\s*([^;]+);/g)]
  .map(([, file, range], index) => ({
    name: `NotoTC${index}`,
    file,
    ranges: range.split(',').map((part) => {
      const [start, end] = part.trim().replace(/^U\+/i, '').split('-');
      return [parseInt(start, 16), parseInt(end ?? start, 16)] as [number, number];
    }),
  }));

export const notoFamily = faces.map((face) => face.name).join(', ');

export type Weight = 400 | 700;
type SatoriFont = { name: string; data: Buffer; weight: Weight; style: 'normal' };

const cache = new Map<string, Promise<Buffer>>();

function instance(face: Face, weight: Weight): Promise<Buffer> {
  const key = `${face.file}@${weight}`;
  let pending = cache.get(key);
  if (!pending) {
    // Keep the whole chunk so one instance serves every card.
    const text = face.ranges.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i))).join('');
    pending = subsetFont(readFileSync(join(dir, face.file)), text, { targetFormat: 'truetype', variationAxes: { wght: weight } });
    cache.set(key, pending);
  }
  return pending;
}

/** The chunks that cover `text`, in both weights. */
export async function notoFonts(text: string): Promise<SatoriFont[]> {
  const codePoints = [...new Set(Array.from(text, (char) => char.codePointAt(0)!))];
  const needed = faces.filter((face) => face.ranges.some(([a, b]) => codePoints.some((cp) => cp >= a && cp <= b)));
  return Promise.all(needed.flatMap((face) => ([400, 700] as const).map(async (weight) => ({
    name: face.name, data: await instance(face, weight), weight, style: 'normal' as const,
  }))));
}
