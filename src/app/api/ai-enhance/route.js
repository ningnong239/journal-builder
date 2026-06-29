import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai'; // ใช้ชื่อแพ็คเกจที่ถูกต้อง
import { supabase } from '@/lib/supabase';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request) {
  try {
    const { articleId, action } = await request.json();

    if (!articleId || !action) {
      return NextResponse.json({ error: 'ข้อมูลไม่ครบถ้วนค่ะ' }, { status: 400 });
    }

    // 1. ดึงข้อมูลบทความวิจัยต้นแบบจากฐานข้อมูล Supabase
    const { data: article, error: fetchErr } = await supabase
      .from('articles')
      .select('*')
      .eq('id', articleId)
      .single();

    if (fetchErr || !article) {
      return NextResponse.json({ error: 'ไม่พบบทความวิจัยในระบบคลาวด์ค่ะ' }, { status: 404 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    if (action === 'spellcheck') {
      // Prompt การตรวจจับและแก้สะกดคำวิชาการทางการพยาบาล
      const prompt = `
        คุณเป็นบรรณาธิการวารสารทางการแพทย์และการพยาบาลของไทย
        กรุณาตรวจสอบและแก้ไขคำสะกดผิด หรือไวยากรณ์ที่ใช้ผิดหลักภาษาในบทความต่อไปนี้:

        "${article.extractedContent}"

        กฎการตอบกลับ:
        1. ส่งผลลัพธ์เป็นข้อความที่มีรูปแบบ HTML ดั้งเดิมคงไว้
        2. จุดที่มีการแก้ไขคำผิด ให้คลุมข้อความนั้นด้วยโค้ด HTML: <span style="background-color: #fef08a; color: #9a3412;" title="คำเดิมสะกดผิด แก้ไขให้ถูกต้องแล้ว">คำที่แก้ไขใหม่</span> เพื่อแสดงสัญลักษณ์สีเหลืองไฮไลต์ในหน้าตัวอย่างเว็บไซต์
      `;

      const result = await model.generateContent(prompt);
      const outputText = result.response.text();

      // บันทึกคำที่แก้ไขใหม่กลับสู่ฐานข้อมูล
      await supabase
        .from('articles')
        .update({ extractedContent: outputText, aiSpellcheckResult: 'ตรวจคำผิดเรียบร้อยแล้ว' })
        .eq('id', articleId);

      return NextResponse.json({ success: true, content: outputText });

    } else if (action === 'vancouver') {
      // แปลงอ้างอิงเป็นสไตล์ Vancouver
      if (!article.referencesRaw || article.referencesRaw.trim() === '') {
        return NextResponse.json({ error: 'กรุณากรอกข้อมูลรายการอ้างอิงดิบก่อนเรียกใช้ AI ค่ะ' }, { status: 400 });
      }

      const prompt = `
        กรุณาแปลงรายการเอกสารอ้างอิงวิจัยต่อไปนี้ให้เป็น "สไตล์แวนคูเวอร์ (Vancouver Style)" ที่ใช้ในวารสารพยาบาลและสากลทางการแพทย์อย่างถูกต้อง 100%:

        "${article.referencesRaw}"

        กฎเกณฑ์:
        1. ตอบกลับเป็นรูปแบบรายการลำดับหมายเลข <ol> และ <li> เท่านั้น โดยเรียงลำดับตามความสอดคล้อง 1, 2, 3...
        2. ชื่อผู้แต่ง, ชื่อบทความวิจัย, ชื่อย่อวารสาร, ปีที่ตีพิมพ์, เล่มที่(ฉบับที่), และหน้า ต้องเว้นวรรคและใช้เครื่องหมายจุด (.) และเซมิโคลอน (;) ให้ตรงตามหลักเกณฑ์ Vancouver สากล
      `;

      const result = await model.generateContent(prompt);
      const formattedText = result.response.text();

      await supabase
        .from('articles')
        .update({ referencesFormatted: formattedText })
        .eq('id', articleId);

      return NextResponse.json({ success: true, references: formattedText });
    }

    return NextResponse.json({ error: 'ไม่มี Action นี้ในระบบค่ะ' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
