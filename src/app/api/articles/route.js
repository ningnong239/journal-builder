import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { uploadToGCS } from '@/lib/gcs';
import { v4 as uuidv4 } from 'uuid';
import mammoth from 'mammoth';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const titleTh = formData.get('titleTh');
    const titleEn = formData.get('titleEn');
    const abstractTh = formData.get('abstractTh');
    const abstractEn = formData.get('abstractEn');
    const keywordTh = formData.get('keywordTh');
    const keywordEn = formData.get('keywordEn');
    const authors = formData.get('authors');
    const authorAffiliation = formData.get('authorAffiliation');
    const correspondingEmail = formData.get('correspondingEmail');
    const templateId = formData.get('templateId');
    const file = formData.get('file');
    const referencesRaw = formData.get('referencesRaw') || '';

    const receivedAt = formData.get('receivedAt');
    const revisedAt = formData.get('revisedAt');
    const acceptedAt = formData.get('acceptedAt');

    if (!titleTh || !titleEn || !authors || !templateId) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลส่วนที่จำเป็นและระบุเทมเพลตก่อนค่ะ' }, { status: 400 });
    }

    let docxUrl = null;
    let extractedContent = '';

    if (file) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // อัปโหลดขึ้น GCS ใน US Region
      const destination = `manuscripts/${uuidv4()}_${file.name}`;
      docxUrl = await uploadToGCS(buffer, destination, file.type);

      // สกัดข้อความจากไฟล์เวิร์ดเป็นโค้ด HTML เพื่อแสดงผลจัดโครงสร้างเว็บ
      const result = await mammoth.convertToHtml({ buffer });
      extractedContent = result.value; 
    }

    const { data: template } = await supabase
      .from('journal_templates')
      .select('*')
      .eq('id', templateId)
      .single();

    const defaultLayoutSettings = template ? {
      fontSize: template.fontSize,
      fontFamily: template.fontFamily,
      lineHeight: template.lineHeight,
      marginTop: template.marginTop,
      marginBottom: template.marginBottom,
      marginLeft: template.marginLeft,
      marginRight: template.marginRight,
      columns: template.columns,
    } : {};

    const { data: newArticle, error } = await supabase
      .from('articles')
      .insert([
        {
          titleTh,
          titleEn,
          abstractTh,
          abstractEn,
          keywordTh,
          keywordEn,
          authors,
          authorAffiliation,
          correspondingEmail,
          docxUrl,
          extractedContent,
          templateId,
          receivedAt,
          revisedAt,
          acceptedAt,
          referencesRaw,
          layoutSettings: defaultLayoutSettings,
          status: 'PENDING',
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, article: newArticle }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, journal_templates(name)')
      .order('createdAt', { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
