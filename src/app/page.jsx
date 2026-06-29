'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, PlusCircle, Upload, ChevronRight, Loader2 } from 'lucide-react';

export default function JournalDashboard() {
  const router = useRouter();
  const [articles, setArticles] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // เตรียมฟอร์มข้อมูลจำลอง (ตามข้อมูล PDF ของคุณชลชญา) เพื่อความสะดวกในการกรอก
  const [titleTh, setTitleTh] = useState('สมรรถนะพยาบาลเฉพาะทางการบำบัดทดแทนไต: แนวทางการพัฒนาคุณภาพการดูแลผู้ป่วยโรคไตเรื้อรังระยะสุดท้าย');
  const [titleEn, setTitleEn] = useState('THE EFFECT OF SELF - MANAGEMENT AND FAMILY PARTICIPATION PROGRAM VIA APPLICATION ON MEDICATION ADHERENCE OF PEOPLE WITH SCHIZOPHRENIA IN THE COMMUNITY.');
  const [abstractTh, setAbstractTh] = useState('บทความวิชาการนี้เป็นการสังเคราะห์องค์ความรู้เกี่ยวกับสมรรถนะของพยาบาลเฉพาะทางการบำบัดทดแทนไตและแนวทางการพัฒนาคุณภาพการดูแลผู้ป่วยโรคไตเรื้อรังระยะสุดท้าย โดยทบทวนวรรณกรรมและเอกสารทางวิชาการที่เกี่ยวข้องทั้งในและต่างประเทศ...');
  const [abstractEn, setAbstractEn] = useState('This academic article synthesizes key knowledge on the competencies of specialized nurses in renal replacement therapy and strategies for improving the quality of care for patients with end-stage renal disease. A review of relevant national...');
  const [keywordTh, setKeywordTh] = useState('โรคไตวายเรื้อรังระยะสุดท้าย/การบำบัดทดแทนไต/สมรรถนะพยาบาล/คุณภาพการดูแล');
  const [keywordEn, setKeywordEn] = useState('End-stage renal disease/Renal replacement therapy/Nursing competency/Quality of care');
  const [authors, setAuthors] = useState('ชลชญา บุญจันทร์ตรี*, ณัฐชมนต์ วรพัฒน์วัชรกุล**');
  const [authorAffiliation, setAuthorAffiliation] = useState('พยาบาลผู้เชี่ยวชาญสาขาการพยาบาลเวชปฏิบัติการบำบัดทดแทนไต สังกัด หน่วยไตเทียม ศูนย์การแพทย์กาญจนาภิเษก คณะแพทยศาสตร์ศิริราชพยาบาล มหาวิทยาลัยมหิดล');
  const [correspondingEmail, setCorrespondingEmail] = useState('kanakwan0269@gmail.com');
  const [referencesRaw, setReferencesRaw] = useState('Sudto C, Steannoppakao P, Chalakbang W. The competency factors of teachers in learning management in the 21st century in educational institutions. J Roi Kaensarn Acad. 2023;8(5).\nFlythe JE, Kimmel SE, Brunelli SM. Rapid fluid removal during dialysis is associated with cardiovascular morbidity and mortality. Kidney Int. 2011;79(2).');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [file, setFile] = useState(null);

  // สถานะวันที่จัดทำเล่มตามแบบวารสารจริง
  const [receivedAt, setReceivedAt] = useState('2024-11-19');
  const [revisedAt, setRevisedAt] = useState('2025-11-26');
  const [acceptedAt, setAcceptedAt] = useState('2026-01-10');

  const fetchData = async () => {
    try {
      const [articlesRes, templatesRes] = await Promise.all([
        fetch('/api/articles'),
        fetch('/api/templates')
      ]);
      if (articlesRes.ok && templatesRes.ok) {
        setArticles(await articlesRes.json());
        const tData = await templatesRes.json();
        setTemplates(tData);
        if (tData.length > 0) setSelectedTemplateId(tData[0].id);
      }
    } catch (error) {
      console.error('เรียกข้อมูลเทมเพลตและบทความล้มเหลว', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!titleTh || !titleEn || !authors || !file || !selectedTemplateId) {
      alert('กรุณากรอกข้อมูลและเลือกไฟล์บทความ Word (.docx) ก่อนส่งระบบจัดทำหน้าค่ะ');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('titleTh', titleTh);
      formData.append('titleEn', titleEn);
      formData.append('abstractTh', abstractTh);
      formData.append('abstractEn', abstractEn);
      formData.append('keywordTh', keywordTh);
      formData.append('keywordEn', keywordEn);
      formData.append('authors', authors);
      formData.append('authorAffiliation', authorAffiliation);
      formData.append('correspondingEmail', correspondingEmail);
      formData.append('templateId', selectedTemplateId);
      formData.append('receivedAt', receivedAt);
      formData.append('revisedAt', revisedAt);
      formData.append('acceptedAt', acceptedAt);
      formData.append('referencesRaw', referencesRaw);
      formData.append('file', file);

      const res = await fetch('/api/articles', { method: 'POST', body: formData });
      if (res.ok) {
        alert('อัปโหลดไฟล์วารสารขึ้นระบบ Google Storage และจัดทำหน้าจำลองสำเร็จแล้วค่ะ!');
        setFile(null);
        fetchData();
      } else {
        const errData = await res.json();
        alert(`เกิดข้อผิดพลาด: ${errData.error}`);
      }
    } catch (err) {
      alert('การเชื่อมต่อกับ API Server ล้มเหลว');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <nav className="bg-white border-b py-4 px-8 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-pink-700 flex items-center justify-center text-white font-bold">JN</div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">ระบบจัดรูปเล่มวารสารการวิจัยทางการพยาบาล</h1>
              <p className="text-xs text-slate-500">จำลองพรีวิวสไตล์คู่คี่ และเสริมระบบจัดทำอ้างอิง Vancouver ด้วย AI</p>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Form Side */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border shadow-sm h-fit space-y-4">
            <h2 className="text-sm font-bold text-slate-950 flex items-center space-x-2 pb-2 border-b">
              <PlusCircle className="h-5 w-5 text-pink-700" />
              <span>ส่งบทความวิชาการเพื่อเข้าเล่ม</span>
            </h2>

            <form onSubmit={handleUploadSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">เลือกเทมเพลตมาตรฐาน</label>
                <select value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)} className="w-full rounded-lg border p-2 bg-slate-50">
                  {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">ชื่อบทความภาษาไทย *</label>
                <input type="text" value={titleTh} onChange={(e) => setTitleTh(e.target.value)} className="w-full rounded-lg border p-2" required />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">ชื่อบทความภาษาอังกฤษ *</label>
                <input type="text" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full rounded-lg border p-2" required />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">ผู้ประพันธ์บรรณกิจ *</label>
                <input type="text" value={authors} onChange={(e) => setAuthors(e.target.value)} className="w-full rounded-lg border p-2" required />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">สถาบัน/สังกัดหน่วยงานเชิงอรรถ</label>
                <input type="text" value={authorAffiliation} onChange={(e) => setAuthorAffiliation(e.target.value)} className="w-full rounded-lg border p-2" />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Corresponding Email</label>
                <input type="email" value={correspondingEmail} onChange={(e) => setCorrespondingEmail(e.target.value)} className="w-full rounded-lg border p-2" />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">รายการเอกสารอ้างอิงต้นฉบับ (ดิบ)</label>
                <textarea value={referencesRaw} onChange={(e) => setReferencesRaw(e.target.value)} rows={3} placeholder="วางอ้างอิงต้นฉบับเพื่อแปลงสไตล์ Vancouver ด้วย AI ภายหลัง" className="w-full rounded-lg border p-2 bg-slate-50" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">คำสำคัญ (ไทย)</label>
                  <input type="text" value={keywordTh} onChange={(e) => setKeywordTh(e.target.value)} className="w-full rounded-lg border p-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Keywords</label>
                  <input type="text" value={keywordEn} onChange={(e) => setKeywordEn(e.target.value)} className="w-full rounded-lg border p-2" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-slate-50 p-2 rounded-lg border">
                <div>
                  <label className="block font-bold text-slate-400 mb-0.5">Received</label>
                  <input type="date" value={receivedAt} onChange={(e) => setReceivedAt(e.target.value)} className="w-full border rounded p-1 text-[10px]" />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-0.5">Revised</label>
                  <input type="date" value={revisedAt} onChange={(e) => setRevisedAt(e.target.value)} className="w-full border rounded p-1 text-[10px]" />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-0.5">Accepted</label>
                  <input type="date" value={acceptedAt} onChange={(e) => setAcceptedAt(e.target.value)} className="w-full border rounded p-1 text-[10px]" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">อัปโหลดต้นฉบับบทความ (.DOCX) *</label>
                <div className="border border-dashed rounded-lg p-3 text-center bg-slate-50 relative hover:bg-slate-100 transition cursor-pointer">
                  <input type="file" accept=".docx" onChange={(e) => e.target.files && setFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" required />
                  <Upload className="h-4 w-4 mx-auto text-slate-400 mb-1" />
                  <span className="text-[10px] block truncate text-slate-600">{file ? file.name : 'กดหรือลากไฟล์ Word เพื่อจัดทำหน้า'}</span>
                </div>
              </div>

              <button type="submit" disabled={uploading} className="w-full bg-pink-700 hover:bg-pink-800 text-white font-bold py-2 rounded-lg transition disabled:opacity-50">
                {uploading ? 'กำลังประมวลผลจัดรูปเล่ม...' : 'บันทึกเข้าคลาวด์และถอดสไตล์'}
              </button>
            </form>
          </div>

          {/* List Side */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border shadow-sm">
            <h2 className="text-sm font-bold text-slate-950 mb-4 flex items-center space-x-2 pb-2 border-b">
              <FileText className="h-5 w-5 text-pink-700" />
              <span>รายการบทความในสารบบสืบค้น</span>
            </h2>

            {loading ? (
              <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-pink-700" /></div>
            ) : (
              <div className="space-y-3">
                {articles.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">ยังไม่พบบทความวิจัยพยาบาลในระบบคลาวด์ค่ะ</p>
                ) : (
                  articles.map(art => (
                    <div key={art.id} onClick={() => router.push(`/editor/${art.id}`)} className="p-4 border bg-slate-50 rounded-xl hover:bg-white transition cursor-pointer flex justify-between items-center group shadow-sm">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="bg-pink-100 text-pink-800 px-2 py-0.5 rounded text-[10px] font-bold">บทความวิชาการ</span>
                          <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px] truncate max-w-[200px]">{art.journal_templates?.name}</span>
                        </div>
                        <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-pink-700 transition text-sm">{art.titleTh}</h4>
                        <p className="text-xs text-slate-400 italic line-clamp-1">{art.titleEn}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-pink-700 transition" />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}


