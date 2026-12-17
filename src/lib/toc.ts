/**
 * Build chapter data for the article TOC from Astro's rendered headings.
 * h2 = chapter (numbered from 1), h3 = sub-item of the preceding chapter.
 */

export interface HeadingLike {
  depth: number;
  slug: string;
  text: string;
}

export interface Chapter {
  no: number;
  slug: string;
  text: string;
  children: { slug: string; text: string }[];
}

/**
 * Astro's heading text is the heading's own text: the autolink icon is drawn by CSS
 * (.icon-link::after), so a trailing "#" is real content ("C#") and must be kept.
 */
function cleanText(text: string): string {
  return text.trim();
}

export function buildChapters(headings: HeadingLike[]): Chapter[] {
  const chapters: Chapter[] = [];
  for (const h of headings) {
    // remark-gfm's generated "Footnotes" heading is not a chapter.
    if (h.slug === 'footnote-label') continue;
    if (h.depth === 2) {
      chapters.push({ no: chapters.length + 1, slug: h.slug, text: cleanText(h.text), children: [] });
    } else if (h.depth === 3 && chapters.length > 0) {
      chapters[chapters.length - 1].children.push({ slug: h.slug, text: cleanText(h.text) });
    }
  }
  return chapters;
}

export function padChapter(no: number): string {
  return String(no).padStart(2, '0');
}
