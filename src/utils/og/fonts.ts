import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Astro moves the prerender module into dist, while the fonts stay in src.
const fontDir = join(process.cwd(), 'src/utils/og/fonts');
// Last-resort CJK fallback: subset from every post on each build, so it covers any character
// a Noto Sans TC chunk might miss.
const cjk = readFileSync(join(fontDir, 'gen-sen-rounded-tw-subset.ttf'));

export const fonts = [
  { name: 'GenSenRounded2TW-R', data: cjk, weight: 400 as const, style: 'normal' as const },
];
