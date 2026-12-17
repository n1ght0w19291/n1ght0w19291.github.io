import type { Root } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';

type MdNode = { type: string; value?: string; children?: MdNode[]; [key: string]: unknown };
type SpoilerNode = {
  type: 'emphasis';
  data: { hName: string; hProperties: Record<string, string | string[]> };
  children: MdNode[];
};

const MARKER = '||';

function spoiler(children: MdNode[]): SpoilerNode {
  return {
    type: 'emphasis',
    data: { hName: 'span', hProperties: { className: ['spoiler'], 'data-spoiler': 'inline' } },
    children,
  };
}

/** True when the nodes would render as nothing (so `||||` stays literal). */
function isEmpty(nodes: MdNode[]): boolean {
  return nodes.every((n) => n.type === 'text' && !n.value);
}

/**
 * Pair `||` markers across the sibling nodes of one parent, not just inside one text node:
 * a hard line break or inline formatting splits the text, so `||a  \nb||` or `||**a**||`
 * have their markers in different text nodes. Inline code is a leaf with no text child,
 * so `||` inside it is never seen. An unmatched opening marker stays plain text.
 */
function wrapSpoilers(children: MdNode[]): MdNode[] | null {
  const out: MdNode[] = [];
  let buffer: MdNode[] | null = null; // collecting spoiler content while non-null
  let changed = false;

  const push = (node: MdNode) => (buffer ?? out).push(node);

  for (const child of children) {
    if (child.type !== 'text' || !child.value?.includes(MARKER)) {
      push(child);
      continue;
    }
    const parts = child.value.split(MARKER);
    parts.forEach((part, i) => {
      if (i > 0) {
        if (buffer === null) {
          buffer = [];
        } else if (isEmpty(buffer)) {
          out.push({ type: 'text', value: MARKER + MARKER });
          buffer = null;
        } else {
          out.push(spoiler(buffer));
          buffer = null;
          changed = true;
        }
      }
      if (part) push({ type: 'text', value: part });
    });
  }

  if (buffer !== null) {
    // Unmatched opening marker: put it and what followed back as they were.
    out.push({ type: 'text', value: MARKER }, ...(buffer as MdNode[]));
  }
  return changed ? out : null;
}

const remarkInlineSpoiler: Plugin<[], Root> = () => (tree) => {
  visit(tree, (node) => {
    const parent = node as MdNode;
    if (!parent.children?.some((c) => c.type === 'text' && c.value?.includes(MARKER))) return;
    const next = wrapSpoilers(parent.children);
    if (next) parent.children = next;
  });
};

export default remarkInlineSpoiler;
