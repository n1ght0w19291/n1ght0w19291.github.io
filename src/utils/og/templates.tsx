import type { CSSProperties, ReactNode } from 'react';
import { SITE_CONFIG } from '../../config/site';
import { notoFamily } from './noto';

type Node = ReactNode;

/*
 * Share cards, 1200×630, in the style of public/og-default.png: white page, faint 40px grid,
 * a soft blue glow top right, and a left-aligned stack of small accent label, bold title and
 * grey subtitle, centred vertically. Nothing else: no logo, no frame.
 */

const PAD_X = 96;
const MEASURE = 1200 - PAD_X * 2;

const colors = {
  background: '#ffffff',
  grid: '#ececf0',
  glow: 'rgba(0,102,204,0.16)',
  title: '#1d1d1f',
  body: '#6e6e73',
  muted: '#86868b',
  accent: '#0066cc',
};

const sans = `${notoFamily}, GenSenRounded2TW-R`;

function frame(children: Node[]): Node {
  return <div style={{
    width: '100%', height: '100%', display: 'flex', position: 'relative',
    backgroundColor: colors.background, fontFamily: sans, color: colors.title,
  }}>
    <div style={{
      position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex',
      backgroundImage: `linear-gradient(to right, ${colors.grid} 1px, transparent 1px), linear-gradient(to bottom, ${colors.grid} 1px, transparent 1px)`,
      backgroundSize: '40px 40px',
    }} />
    <div style={{
      position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex',
      backgroundImage: `radial-gradient(circle at 82% 16%, ${colors.glow} 0%, rgba(0,102,204,0.06) 34%, rgba(255,255,255,0) 62%)`,
    }} />
    {/* Positioned so it paints above the absolute grid and glow layers, as browsers stack them. */}
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', padding: `64px ${PAD_X}px` }}>
      {children}
    </div>
  </div>;
}

const wide = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|[　-〿＀-￯]/u;

/** Rough rendered width in em for Noto Sans TC Bold. */
function measure(value: string): number {
  return Array.from(value).reduce((sum, char) => sum + (wide.test(char) ? 1 : char === ' ' ? 0.24 : /[A-Z0-9]/.test(char) ? 0.66 : 0.56), 0);
}

/** Largest size at which the title fits in `maxLines`; otherwise the smallest, clamped. */
function titleSize(value: string, maxLines: number): number {
  const sizes = [96, 84, 72, 62, 54, 48];
  // 0.85: lines rarely fill edge to edge, since breaks fall between words.
  return sizes.find((size) => Math.ceil((measure(value) * size) / (MEASURE * 0.85)) <= maxLines) ?? sizes[sizes.length - 1];
}

function clamped(text: string, lines: number, style: CSSProperties): Node {
  return <div key={text} style={{ display: 'block', lineClamp: lines, overflow: 'hidden', textOverflow: 'ellipsis', ...style }}>{text}</div>;
}

function label(text: string): Node {
  return <div key="label" style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: colors.accent }}>{text}</div>;
}

function formattedDate(date?: string | Date): string | undefined {
  if (!date) return undefined;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE_CONFIG.timeZone ?? 'UTC', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(date));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

const normalize = (value: string) => value.trim().toLowerCase().replace(/[\s._-]+/g, '');

/**
 * The description, unless it only repeats what the card already shows: a tag or the category
 * (e.g. "Dreamhack"), or the title itself (e.g. "picoCTF 2025 writeup" under "picoCTF 2025").
 */
function usefulDescription(description: string | undefined, title: string, labels: string[]): string | undefined {
  const value = normalize(description ?? '').replace(/writeup$/, '');
  const heading = normalize(title);
  if (!value || labels.some((l) => normalize(l) === value)) return undefined;
  if (heading.includes(value) || value.includes(heading)) return undefined;
  return description!.trim();
}

type ContentOptions = {
  title: string;
  description?: string;
  category?: string;
  date?: string | Date;
  tags?: string[];
};

function contentTemplate({ title, description, category = 'Competitions', date, tags = [] }: ContentOptions): Node {
  const detail = usefulDescription(description, title, [category, ...tags]);
  const meta = [formattedDate(date), ...tags.slice(0, 3)].filter(Boolean).join('  ·  ');
  const lines = detail ? 2 : 3;

  return frame([
    label(category),
    clamped(title, lines, { marginTop: 6, fontSize: titleSize(title, lines), fontWeight: 700, lineHeight: 1.25, paddingBottom: 4, letterSpacing: '-0.01em' }),
    detail ? clamped(detail, 2, { marginTop: 22, fontSize: 32, lineHeight: 1.45, color: colors.body, maxWidth: 900 }) : null,
    meta ? <div key="meta" style={{ display: 'flex', marginTop: detail ? 26 : 22, fontSize: detail ? 24 : 32, color: detail ? colors.muted : colors.body }}>{meta}</div> : null,
  ]);
}

export function postTemplate(options: string | ContentOptions): Node {
  return contentTemplate(typeof options === 'string' ? { title: options } : options);
}

export function projectTemplate(options: ContentOptions): Node {
  return contentTemplate({ ...options, category: 'Project' });
}

/** Home card: the author's name as the title and the description without its trailing "by <author>". */
export function siteTemplate(): Node {
  const escaped = SITE_CONFIG.author.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagline = SITE_CONFIG.description.replace(new RegExp(`,?\\s+by\\s+${escaped}\\.?$`, 'i'), '.');
  return frame([
    label('Blog'),
    <div key="name" style={{ display: 'flex', marginTop: 6, fontSize: 112, fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.02em' }}>{SITE_CONFIG.author}</div>,
    clamped(tagline, 2, { marginTop: 22, fontSize: 32, lineHeight: 1.45, color: colors.body, maxWidth: 900 }),
  ]);
}
