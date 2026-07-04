export const CHARS_PER_LINE = 35;
export const LINES_PER_PAGE = 35;

export function htmlToPlainText(html) {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function wrapTextToLines(text, charsPerLine = CHARS_PER_LINE) {
  if (!text) return [];

  const lines = [];
  const paragraphs = text.split(/\n+/);

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;

      if (candidate.length <= charsPerLine) {
        currentLine = candidate;
        continue;
      }

      if (currentLine) {
        lines.push(currentLine);
        currentLine = '';
      }

      if (word.length <= charsPerLine) {
        currentLine = word;
        continue;
      }

      for (let i = 0; i < word.length; i += charsPerLine) {
        lines.push(word.slice(i, i + charsPerLine));
      }
    }

    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

export function paginateLines(lines, linesPerPage = LINES_PER_PAGE) {
  if (!lines.length) return [[]];

  const pages = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage));
  }
  return pages;
}

export function splitIntoColumnPages(lines, columns = 1, linesPerColumn = LINES_PER_PAGE) {
  if (columns <= 1) {
    return paginateLines(lines, linesPerColumn).map((pageLines) => ({
      left: pageLines,
      right: [],
    }));
  }

  const pages = [];
  const linesPerPhysicalPage = linesPerColumn * 2;

  for (let i = 0; i < lines.length; i += linesPerPhysicalPage) {
    const chunk = lines.slice(i, i + linesPerPhysicalPage);
    pages.push({
      left: chunk.slice(0, linesPerColumn),
      right: chunk.slice(linesPerColumn, linesPerPhysicalPage),
    });
  }

  return pages.length ? pages : [{ left: [], right: [] }];
}

export function buildJournalPages(article, columns = 1) {
  const bodySource =
    htmlToPlainText(article?.extractedContent) ||
    article?.abstractTh ||
    '';

  const bodyLines = wrapTextToLines(bodySource);
  const bodyPages = splitIntoColumnPages(bodyLines, columns);

  const referenceSource =
    htmlToPlainText(article?.referencesFormatted) ||
    article?.referencesRaw ||
    '';

  const referenceLines = wrapTextToLines(referenceSource);
  const referencePages = paginateLines(referenceLines, LINES_PER_PAGE);

  return {
    bodyPages,
    referencePages,
    totalPages: 1 + bodyPages.length + Math.max(referencePages.length, 1),
  };
}
