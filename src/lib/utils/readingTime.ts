import { THEME } from '../../config/theme';

export function getWordCount(text: string): number {
  if (!text) return 0;
  const withoutCode = text
    .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, ' ')
    .replace(/^~~~[^\n]*\n[\s\S]*?^~~~[ \t]*$/gm, ' ')
    .replace(/(`+)([^\n]*?)\1/g, (_match: string, _ticks: string, code: string) => ` ${code.replace(/[{}]/g, ' ')} `);
  const withoutImports = withoutCode.replace(/^(?:import|export)\s.*$/gm, ' ');
  let withoutExpressions = '';
  let expressionDepth = 0;
  for (const line of withoutImports.split(/(?<=\n)/)) {
    if (line.trim() === '') {
      expressionDepth = 0;
      withoutExpressions += line;
      continue;
    }
    for (const char of line) {
      if (char === '{') {
        expressionDepth++;
      } else if (char === '}' && expressionDepth > 0) {
        expressionDepth--;
      } else if (expressionDepth === 0) {
        withoutExpressions += char;
      }
    }
  }
  const withoutHtml = withoutExpressions.replace(/<[^>]*>/g, ' ');
  const withoutMarkdown = withoutHtml
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/>\s/g, '')
    .replace(/[-*+]\s/g, '')
    .replace(/\d+\.\s/g, '');
  const cjkChars = (withoutMarkdown.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
  const englishWords = (withoutMarkdown.match(/[a-zA-Z]+/g) || []).length;
  return cjkChars + englishWords;
}

export function getReadingTime(wordCount: number, wpm: number = THEME.posts.readingWpm): number {
  if (wordCount === 0) return 1;
  return Math.max(1, Math.ceil(wordCount / wpm));
}

