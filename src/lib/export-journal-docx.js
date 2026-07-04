import * as docx from 'docx';
import {
  CHARS_PER_LINE,
  LINES_PER_PAGE,
  buildJournalPages,
  htmlToPlainText,
  wrapTextToLines,
} from './pagination';

function parseFontSize(fontSize = '14px') {
  const match = String(fontSize).match(/(\d+)/);
  return match ? Number(match[1]) * 2 : 28;
}

function lineParagraph(text, fontSize) {
  return new docx.Paragraph({
    children: [
      new docx.TextRun({
        text: text || ' ',
        font: 'TH Sarabun New',
        size: fontSize,
      }),
    ],
    spacing: { after: 60, line: 276 },
  });
}

function pageBreakParagraph() {
  return new docx.Paragraph({
    children: [new docx.PageBreak()],
  });
}

function headingParagraph(text, fontSize, centered = false) {
  return new docx.Paragraph({
    children: [
      new docx.TextRun({
        text,
        font: 'TH Sarabun New',
        size: fontSize + 4,
        bold: true,
      }),
    ],
    alignment: centered ? docx.AlignmentType.CENTER : docx.AlignmentType.LEFT,
    spacing: { after: 120 },
  });
}

function addFixedLines(lines, fontSize, children, linesPerPage = LINES_PER_PAGE) {
  const pages = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage));
  }

  if (!pages.length) pages.push([]);

  pages.forEach((pageLines, pageIndex) => {
    if (pageIndex > 0) children.push(pageBreakParagraph());
    pageLines.forEach((line) => children.push(lineParagraph(line, fontSize)));
  });
}

export async function buildJournalDocxBuffer(article, layoutSettings = {}) {
  const fontSize = parseFontSize(layoutSettings.fontSize || '14px');
  const columns = layoutSettings.columns || 1;
  const { bodyPages, referencePages } = buildJournalPages(article, columns);
  const children = [];

  children.push(
    headingParagraph('บทความวิชาการ', fontSize),
    headingParagraph(article.titleTh || '', fontSize, true),
    new docx.Paragraph({
      children: [
        new docx.TextRun({
          text: article.titleEn || '',
          font: 'TH Sarabun New',
          size: fontSize,
          italics: true,
        }),
      ],
      alignment: docx.AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new docx.Paragraph({
      children: [
        new docx.TextRun({
          text: article.authors || '',
          font: 'TH Sarabun New',
          size: fontSize,
          bold: true,
        }),
      ],
      alignment: docx.AlignmentType.CENTER,
      spacing: { after: 200 },
    })
  );

  if (article.abstractTh) {
    children.push(headingParagraph('บทคัดย่อ', fontSize, true));
    addFixedLines(wrapTextToLines(article.abstractTh, CHARS_PER_LINE), fontSize, children, LINES_PER_PAGE);
    children.push(
      new docx.Paragraph({
        children: [
          new docx.TextRun({ text: 'คำสำคัญ: ', bold: true, font: 'TH Sarabun New', size: fontSize }),
          new docx.TextRun({ text: article.keywordTh || '-', font: 'TH Sarabun New', size: fontSize }),
        ],
        spacing: { after: 160 },
      })
    );
  }

  if (article.abstractEn) {
    children.push(headingParagraph('ABSTRACT', fontSize, true));
    addFixedLines(wrapTextToLines(article.abstractEn, CHARS_PER_LINE), fontSize, children, LINES_PER_PAGE);
    children.push(
      new docx.Paragraph({
        children: [
          new docx.TextRun({ text: 'Keyword: ', bold: true, font: 'TH Sarabun New', size: fontSize }),
          new docx.TextRun({ text: article.keywordEn || '-', font: 'TH Sarabun New', size: fontSize, italics: true }),
        ],
        spacing: { after: 200 },
      })
    );
  }

  children.push(pageBreakParagraph());

  bodyPages.forEach((page, index) => {
    if (index > 0) children.push(pageBreakParagraph());

    if (columns > 1) {
      const maxRows = Math.max(page.left.length, page.right.length);
      for (let row = 0; row < maxRows; row += 1) {
        const left = (page.left[row] || '').padEnd(CHARS_PER_LINE, ' ');
        const right = page.right[row] || '';
        children.push(lineParagraph(`${left}    ${right}`, fontSize));
      }
    } else {
      page.left.forEach((line) => children.push(lineParagraph(line, fontSize)));
    }
  });

  children.push(pageBreakParagraph());
  children.push(headingParagraph('รายการเอกสารอ้างอิง (References)', fontSize));

  const referenceLines = wrapTextToLines(
    htmlToPlainText(article.referencesFormatted) || article.referencesRaw || 'ไม่พบอ้างอิงที่ระบุ',
    CHARS_PER_LINE
  );
  addFixedLines(referenceLines, fontSize, children, LINES_PER_PAGE);

  const document = new docx.Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              bottom: 720,
              left: 720,
              right: 720,
            },
          },
        },
        children,
      },
    ],
  });

  return docx.Packer.toBuffer(document);
}
