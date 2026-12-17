/**
 * Wrap every kaomoji listed in src/config/kaomoji.ts in <span class="kaomoji">,
 * which is styled `white-space: nowrap` so a line break never splits it.
 * Text inside code, math and similar elements is left alone.
 */
import { KAOMOJI } from '../../src/config/kaomoji';

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const SKIP = new Set(['code', 'pre', 'kbd', 'samp', 'script', 'style', 'math', 'svg', 'textarea']);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildPattern(list: readonly string[]): RegExp | null {
  const items = [...new Set(list.map((s) => s.trim()).filter(Boolean))]
    // Longer first, so a kaomoji that contains a shorter one wins.
    .sort((a, b) => b.length - a.length)
    .map(escape);
  return items.length ? new RegExp(items.join('|'), 'g') : null;
}

function isKaomojiSpan(node: HastNode): boolean {
  const cls = node.properties?.className;
  return Array.isArray(cls) && cls.includes('kaomoji');
}

function split(value: string, pattern: RegExp): HastNode[] | null {
  pattern.lastIndex = 0;
  const out: HastNode[] = [];
  let last = 0;
  for (const m of value.matchAll(pattern)) {
    const i = m.index!;
    if (i > last) out.push({ type: 'text', value: value.slice(last, i) });
    out.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['kaomoji'] },
      children: [{ type: 'text', value: m[0] }],
    });
    last = i + m[0].length;
  }
  if (!out.length) return null;
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function walk(node: HastNode, pattern: RegExp): void {
  if (!node.children) return;
  if (node.type === 'element' && (SKIP.has(node.tagName!) || isKaomojiSpan(node))) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === 'text' && child.value) return split(child.value, pattern) ?? [child];
    walk(child, pattern);
    return [child];
  });
}

export default function rehypeKaomojiNowrap(options: { list?: readonly string[] } = {}) {
  const pattern = buildPattern(options.list ?? KAOMOJI);
  return (tree: HastNode) => {
    if (pattern) walk(tree, pattern);
  };
}
