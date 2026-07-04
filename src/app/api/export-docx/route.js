import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, ShadingType } from 'docx';

export async function POST(req) {
  try {
    const body = await req.json();
    const { mode, data } = body; // mode: 'report' (ใบแจ้งแก้พร้อมไฮไลท์) หรือ 'compile' (เล่มจริงสไตล์ชลชญา)

    let doc;

    if (mode === 'report') {
      // --- สร้างใบแจ้งจุดผิดพลาดตาม Checklist พร้อมทำสี Highlight ---
      const { articleTitle, failedItems, failedSnippets } = data;

      const checklistTableRows = [
        new TableRow({
          children: [
            new TableCell({ 
              shading: { fill: "1E1B4B" }, // สีกรมท่า (Blue-950)
              children: [new Paragraph({ children: [new TextRun({ text: 'เกณฑ์ตรวจสอบ', bold: true, color: "FFFFFF" })] })], 
              width: { size: 20, type: WidthType.PERCENTAGE } 
            }),
            new TableCell({ 
              shading: { fill: "1E1B4B" },
              children: [new Paragraph({ children: [new TextRun({ text: 'รายละเอียดข้อบกพร่องตามกฎ', bold: true, color: "FFFFFF" })] })], 
              width: { size: 80, type: WidthType.PERCENTAGE } 
            })
          ]
        })
      ];

      failedItems.forEach(item => {
        checklistTableRows.push(
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ text: `ข้อที่ ${item.id}`, bold: true })] }),
              new TableCell({ children: [new Paragraph({ text: item.comment, color: "DC2626" })] })
            ]
          })
        );
      });

      // ดึงรายละเอียด Snippets ที่ผิดพลาดในไฟล์มาทำบล็อกไฮไลท์ในหน้ากระดาษ Word
      const snippetSections = [];
      if (failedSnippets && failedSnippets.length > 0) {
        failedSnippets.forEach((snippet, index) => {
          snippetSections.push(
            new Paragraph({
              children: [
                new TextRun({ text: `📍 จุดผิดที่ตรวจพบจุดที่ ${index + 1} (อิงเกณฑ์ข้อ ${snippet.checklistId}):`, bold: true, size: 26, color: "991B1B" })
              ],
              spacing: { before: 200, after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "ข้อความเดิมในเอกสาร: ", bold: true, size: 24 }),
                new TextRun({ 
                  text: ` "${snippet.incorrectText}" `, 
                  highlight: "yellow", // ไฮไลท์พื้นหลังสีเหลืองเสมือนจริงใน Word
                  bold: true,
                  color: "990000"
                })
              ],
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "💡 แนวทางการแก้ไขให้ถูกต้อง: ", bold: true, color: "16A34A" }),
                new TextRun({ text: snippet.correctFormatExplanation, italics: true })
              ],
              spacing: { after: 300 }
            })
          );
        });
      }

      doc = new Document({
        styles: {
          default: {
            document: {
              run: {
                font: "TH SarabunPSK",
                size: 32 // 16pt ในระบบ Word
              }
            }
          }
        },
        sections: [{
          properties: {
            page: {
              margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } // ขอบ 1 นิ้วโดยรอบ
            }
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: "ใบแจ้งการแก้ไขจุดบกพร่องของวารสารทางการพยาบาล นวัตกรรม และสุขภาพ", bold: true, size: 36, color: "1E1B4B" }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 }
            }),
            new Paragraph({ 
              children: [
                new TextRun({ text: "ชื่อบทความวิชาการ/วิจัย: ", bold: true }),
                new TextRun({ text: articleTitle || 'บทความนำเสนอที่ส่งประเมิน' })
              ], 
              spacing: { after: 200 } 
            }),
            new Paragraph({ 
              children: [
                new TextRun({ text: "สถานะ: ", bold: true }),
                new TextRun({ text: "⚠️ ต้องนำบทความกลับไปแก้ไขตามรายการไฮไลท์ที่ระบุด้านล่าง", color: "DC2626", bold: true })
              ], 
              spacing: { after: 300 } 
            }),
            new Paragraph({
              children: [new TextRun({ text: "📋 สรุปรายการเกณฑ์ที่ไม่ผ่านพิจารณา", bold: true, size: 28 })],
              spacing: { after: 150 }
            }),
            new Table({
              rows: checklistTableRows,
              width: { size: 100, type: WidthType.PERCENTAGE }
            }),
            new Paragraph({
              children: [new TextRun({ text: "🔍 รายละเอียดจุดที่ขัดแย้ง (Highlight Sections)", bold: true, size: 28 })],
              spacing: { before: 400, after: 100 }
            }),
            ...snippetSections,
            new Paragraph({
              children: [
                new TextRun({ text: "กรุณาตรวจสอบข้อความที่ได้รับการไฮไลท์สีเหลืองในเอกสารต้นฉบับของท่าน และแก้ไขตามคำแนะนำก่อนจัดส่งพิจารณาใหม่อีกครั้ง", italics: true, color: "4B5563" })
              ],
              spacing: { before: 400 }
            })
          ]
        }]
      });

    } else {
      // --- สร้างเอกสารประกอบเล่มวารสารสำเร็จรูปตามสไตล์เทมเพลตคุณชลชญา ---
      const { headerText, titleTh, titleEn, authors, abstractTh, abstractEn, keywords, mainContent, references } = data;

      const abstractTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
          bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
          left: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
          right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: "F2F2F2", type: ShadingType.CLEAR, color: "auto" },
                margins: { top: 200, bottom: 200, left: 300, right: 300 },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: "บทคัดย่อ", bold: true, size: 24 })],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 120 }
                  }),
                  new Paragraph({ text: abstractTh, size: 22, spacing: { after: 200 } }),
                  new Paragraph({
                    children: [new TextRun({ text: "Abstract", bold: true, size: 24, font: "Times New Roman" })],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 120 }
                  }),
                  new Paragraph({ text: abstractEn, size: 22, font: "Times New Roman" })
                ]
              })
            ]
          })
        ]
      });

      doc = new Document({
        styles: {
          default: {
            document: {
              run: {
                font: "TH SarabunPSK",
                size: 32 // 16pt
              }
            }
          }
        },
        sections: [{
          properties: {
            page: {
              margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } // ขอบ 1 นิ้วเท่ากัน
            }
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: headerText || "วารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ", bold: true, size: 20 })
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 }
            }),
            new Paragraph({
              children: [new TextRun({ text: titleTh, bold: true, size: 36 })],
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [new TextRun({ text: titleEn, bold: true, italics: true, size: 32, font: "Times New Roman" })],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 }
            }),
            new Paragraph({
              children: [new TextRun({ text: authors, size: 24 })],
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 }
            }),
            abstractTable,
            new Paragraph({
              children: [
                new TextRun({ text: "คำสำคัญ: ", bold: true }),
                new TextRun({ text: keywords })
              ],
              spacing: { before: 200, after: 400 }
            }),
            new Paragraph({
              children: [new TextRun({ text: "บทนำ", bold: true, size: 28 })],
              spacing: { after: 100 }
            }),
            new Paragraph({
              text: mainContent,
              alignment: AlignmentType.JUSTIFY,
              spacing: { after: 300 }
            }),
            new Paragraph({
              children: [new TextRun({ text: "เอกสารอ้างอิง (References)", bold: true, size: 28 })],
              spacing: { before: 400, after: 200 }
            }),
            ...references.split('\n').map(ref => new Paragraph({ text: ref, spacing: { after: 60 } }))
          ]
        }]
      });
    }

    const b64 = await Packer.toBase64String(doc);
    return new Response(Buffer.from(b64, 'base64'), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename=${mode === 'report' ? 'checklist_needed_edits' : 'compiled_journal'}.docx`
      }
    });

  } catch (error) {
    console.error('DOCX Engine Error:', error);
    return Response.json({ error: 'ดาวน์โหลดไฟล์ไม่สำเร็จ', detail: error.message }, { status: 500 });
  }
}


