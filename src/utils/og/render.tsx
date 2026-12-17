import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { isValidElement, type ReactNode } from 'react';
import { fonts } from './fonts';
import { notoFonts } from './noto';

/** Every string in the tree, so only the Noto chunks the card uses are loaded. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

export async function renderOg(node: ReactNode): Promise<Uint8Array> {
  const svg = await satori(node, { width: 1200, height: 630, embedFont: true, fonts: [...(await notoFonts(textOf(node))), ...fonts] });
  return new Resvg(svg).render().asPng();
}
