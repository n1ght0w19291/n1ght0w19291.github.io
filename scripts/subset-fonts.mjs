import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceFont = resolve(projectRoot, 'scripts/fonts/gen-sen-rounded-tw.otf');

function parseArgs(args) {
  const options = {
    src: resolve(projectRoot, 'src'),
    out: resolve(projectRoot, 'src/utils/og/fonts/gen-sen-rounded-tw-subset.ttf'),
    web: resolve(projectRoot, 'src/assets/fonts/gen-sen-rounded-tw-subset.woff2'),
  };

  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    if (flag !== '--src' && flag !== '--out' && flag !== '--web') {
      throw new Error(`Unknown option: ${flag}`);
    }

    const value = args[index + 1];
    if (!value || value.startsWith('--')) {
      throw new Error(`Missing value for ${flag}`);
    }

    options[flag.slice(2)] = isAbsolute(value) ? value : resolve(process.cwd(), value);
    index += 1;
  }

  return options;
}

/** Every text file under src: posts, the about page, résumé components and UI strings. */
const TEXT_FILE = /\.(astro|css|html|js|jsx|json|md|mdx|ts|tsx|svg)$/i;

async function collectText(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const files = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectText(path)));
    else if (entry.isFile() && TEXT_FILE.test(entry.name)) files.push(path);
  }
  return files;
}

async function main() {
  const { src, out, web } = parseArgs(process.argv.slice(2));

  try {
    await stat(sourceFont);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Source font is missing: ${sourceFont}`);
    }
    throw error;
  }

  const paths = await collectText(src);
  const chunks = await Promise.all(paths.map((path) => readFile(path, 'utf8')));
  const characters = new Set(Array.from({ length: 95 }, (_, index) => String.fromCharCode(index + 32)));
  for (const character of chunks.join('').replace(/\uFEFF/g, '')) characters.add(character);
  const text = [...characters].sort((left, right) => left.codePointAt(0) - right.codePointAt(0)).join('');

  const source = await readFile(sourceFont);
  // TTF for the share images (Satori), WOFF2 for the site's CJK text (styles/fonts.css).
  for (const [path, targetFormat] of [
    [out, 'truetype'],
    [web, 'woff2'],
  ]) {
    const subset = await subsetFont(source, text, { targetFormat });
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, subset);
    console.log(`Subset font generated: ${path} (${characters.size} chars, ${subset.byteLength} bytes)`);
  }
}

main().catch((error) => {
  console.error(`Font subset generation failed: ${error.message}`);
  process.exitCode = 1;
});
