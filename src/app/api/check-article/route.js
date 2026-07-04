import { GoogleGenerativeAI } from '@google/generative-ai';
import pdf from 'pdf-parse';
import { uploadToGCS } from '@/lib/gcsClient';
import { supabase } from '@/lib/supabaseClient';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return Response.json({ error: 'ไม่พบไฟล์บทความที่อัปโหลด' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // 1. แปลงไฟล์ PDF เป็นข้อความเพื่อนำไปวิเคราะห์ด้วย Gemini
    const pdfData = await pdf(buffer);
    const textContent = pdfData.text;

    // 2. อัปโหลดไฟล์ต้นฉบับขึ้น Google Cloud Storage
    const fileName = `${Date.now()}_${file.name}`;
    const gcsUrl = await uploadToGCS(buffer, fileName, file.type);

    // 3. ใช้ Gemini ตรวจสอบโครงสร้างว่ามี "ตาราง" หรือไม่ เพื่อแยกประเภทบทความ
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const classificationPrompt = `
      คุณเป็นบรรณาธิการวารสาร ช่วยวิเคราะห์ข้อความต่อไปนี้ว่ามีการนำเสนอข้อมูลในลักษณะ "ตาราง" (Table) หรือไม่?
      ให้ตอบสั้นๆ เพียงคำเดียวว่า "YES" (หากมีโครงสร้างตารางหรือคำว่า ตารางที่/Table 1, 2) หรือ "NO" (หากไม่มีเลย)

      ข้อความบทความ:
      ${textContent.substring(0, 8000)}
    `;

    const classificationResult = await model.generateContent(classificationPrompt);
    const hasTablesText = classificationResult.response.text().trim().toUpperCase();
    const isResearchArticle = hasTablesText.includes('YES');
    const articleType = isResearchArticle ? 'research' : 'academic';

    // 4. ตั้งค่าเงื่อนไขการประเมินแยกประเภทบทความวิจัย / บทความวิชาการ
    let checklistPrompt = '';

    if (isResearchArticle) {
      // บทความวิจัย: เช็คครบ 4.1 - 4.18
      checklistPrompt = `
        คุณเป็นบรรณาธิการวารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ
        บทความนี้ได้รับการวิเคราะห์ว่าเป็น "บทความวิจัย" (เนื่องจากตรวจพบตารางข้อมูล)
        โปรดตรวจสอบบทความตามเกณฑ์ดังต่อไปนี้แบบเข้มงวด (ข้อ 4.1 ถึง 4.18 ทั้งหมด):
        - 4.1 ถึง 4.3: ข้อมูลสมาชิกและการส่งบทความเบื้องต้น
        - 4.4: ชื่อเรื่องมีทั้งภาษาไทยและภาษาอังกฤษ
        - 4.5: รายละเอียดผู้นิพนธ์และสังกัดเชิงอรรถ
        - 4.6: บทคัดย่อภาษาไทยไม่เกิน 250 คำ มีครบถ้วน (วัตถุประสงค์, แบบแผน, วิธีดำเนินการ, ผล, สรุป)
        - 4.7: บทคัดย่ออังกฤษ มีองค์ประกอบครบ (Purpose, Design, Methods, Results, Conclusion) พร้อม corresponding author และ email
        - 4.8: คำสำคัญ (Keyword) ไทย-อังกฤษ อย่างละ 3-5 คำ มีเครื่องหมาย / คั่น
        - 4.9: บทนำ ระบุความเป็นมา ความสำคัญ วัตถุประสงค์ กรอบแนวคิด
        - 4.10: วิธีดำเนินการวิจัย มีระเบียบวิธี กลุ่มตัวอย่าง เครื่องมือ การพิทักษ์สิทธิ์ สถิติ
        - 4.11: มีหัวข้อผลการวิจัย และมีตาราง/รูปภาพรวมไม่เกิน 2 ตาราง
        - 4.12: หัวข้ออภิปรายผลการวิจัย
        - 4.13: หัวข้อสรุปผลการวิจัย
        - 4.14: ข้อเสนอแนะการนำไปใช้และการวิจัยต่อไป
        - 4.15: อ้างอิงระบบ Vancouver ไม่เกิน 25 รายการ มีหมายเลขในเนื้อเรื่อง
        - 4.16: อ้างอิงภาษาอังกฤษเท่านั้น (ถ้าเป็นภาษาไทยต้องแปลแล้วลงท้ายด้วย (in Thai))
        - 4.17: การพิมพ์และขนาด TH SarabunPSK 16 หนา 7-13 หน้า ขอบกระดาษ 1 นิ้วรอบด้าน
        - 4.18: การเยื้องและเรียงหัวข้อข้อย่อยเว้น 4 ตัวอักษร
      `;
    } else {
      // บทความวิชาการ: เช็คเฉพาะ 4.1 - 4.9 และ 4.15 - 4.18 เท่านั้น
      checklistPrompt = `
        คุณเป็นบรรณาธิการวารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ
        บทความนี้ได้รับการวิเคราะห์ว่าเป็น "บทความวิชาการ" (เนื่องจากไม่พบโครงสร้างตารางข้อมูลในเนื้อหา)
        โปรดตรวจสอบบทความโดยประเมินแบบเฉพาะเจาะจงเฉพาะข้อต่อไปนี้เท่านั้น (ข้ามส่วนที่เกี่ยวกับระเบียบวิธีวิจัยและผลการทดลอง):
        - 4.1 ถึง 4.3: ข้อมูลสมาชิกและการส่งบทความเบื้องต้น
        - 4.4: ชื่อเรื่องมีทั้งภาษาไทยและภาษาอังกฤษ
        - 4.5: รายละเอียดผู้นิพนธ์และสังกัดเชิงอรรถ
        - 4.6: บทคัดย่อภาษาไทยไม่เกิน 250 คำ มีครบองค์ประกอบของบทความวิชาการ
        - 4.7: บทคัดย่ออังกฤษ มีองค์ประกอบครบ พร้อม corresponding author และ email
        - 4.8: คำสำคัญ (Keyword) ไทย-อังกฤษ อย่างละ 3-5 คำ มีเครื่องหมาย / คั่น
        - 4.9: บทนำ ระบุความเป็นมาและความสำคัญอย่างกระชับ
        - 4.15: อ้างอิงระบบ Vancouver ไม่เกิน 25 รายการ มีหมายเลขเรียงตามการอ้างอิงในเนื้อหา
        - 4.16: อ้างอิงภาษาอังกฤษเท่านั้น (ถ้าเป็นภาษาไทยต้องแปลแล้วลงท้ายด้วย (in Thai))
        - 4.17: การพิมพ์และขนาด TH SarabunPSK 16 หนา 7-13 หน้า ขอบกระดาษ 1 นิ้วรอบด้าน
        - 4.18: การเยื้องและเรียงหัวข้อข้อย่อยเว้น 4 ตัวอักษร
      `;
    }

    checklistPrompt += `
      โปรดแสดงผลลัพธ์การประเมินในรูปแบบ JSON เท่านั้น ห้ามใส่ข้อความอธิบายอื่นนอกเหนือจากโครงสร้าง JSON ดังนี้:
      {
        "title_th": "ชื่อเรื่องภาษาไทยที่พบล่าสุดในไฟล์",
        "articleType": "${articleType}",
        "isPassed": true/false (จะเป็น true ต่อเมื่อผ่านครบถ้วนทุกข้อ),
        "checkedItems": [
          {
            "id": "4.x",
            "passed": true/false,
            "comment": "ระบุเหตุผลรายละเอียดภาษาไทยสั้นๆ หากไม่ผ่านเกณฑ์"
          }
        ],
        "failedSnippets": [
          {
            "checklistId": "4.x",
            "incorrectText": "ยกข้อความดั้งเดิมจริงๆ จากบทความในส่วนที่ขัดแย้งกับ Checklist ออกมาให้ถูกต้องที่สุดเพื่อนำไปทำไฮไลท์",
            "correctFormatExplanation": "อธิบายเฉพาะเจาะจงว่าจุดนี้ทำไมถึงผิด และต้องปรับแก้เป็นรูปแบบใดจึงจะผ่านเกณฑ์"
          }
        ]
      }

      เนื้อความที่ใช้สำหรับประเมินผล:
      ${textContent.substring(0, 15000)}
    `;

    // 5. ประมวลผลลัพธ์ผ่าน Gemini AI
    const evaluationResult = await model.generateContent(checklistPrompt);
    const responseText = evaluationResult.response.text();

    const jsonString = responseText.replace(/```json|```/g, '').trim();
    const evaluationJson = JSON.parse(jsonString);

    // 6. บันทึกข้อมูลประวัติลงในฐานข้อมูล Supabase
    const { data: insertedArticle, error: articleErr } = await supabase
      .from('articles')
      .insert({
        title_th: evaluationJson.title_th || file.name,
        article_type: articleType,
        gcs_file_url: gcsUrl
      })
      .select()
      .single();

    if (articleErr) throw articleErr;

    const failedItems = evaluationJson.checkedItems.filter(item => !item.passed);
    const isPassed = failedItems.length === 0;

    const { data: insertedChecklist, error: checkErr } = await supabase
      .from('checklist_runs')
      .insert({
        article_id: insertedArticle.id,
        is_passed: isPassed,
        failed_items: failedItems,
        failed_snippets: evaluationJson.failedSnippets || []
      })
      .select()
      .single();

    if (checkErr) throw checkErr;

    return Response.json({
      articleId: insertedArticle.id,
      articleType: articleType,
      isPassed: isPassed,
      failedItems: failedItems,
      failedSnippets: evaluationJson.failedSnippets || [],
      allResults: evaluationJson.checkedItems
    });

  } catch (error) {
    console.error('Checklist Analytics Error:', error);
    return Response.json({ error: 'กระบวนการวิเคราะห์ล้มเหลว', detail: error.message }, { status: 500 });
  }
}
