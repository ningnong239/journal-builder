'use client';
import { useState } from 'react';

export default function JournalCheckerPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [docxReport, setDocxReport] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return alert('กรุณาเลือกไฟล์ PDF บทความก่อนครับ');
    setLoading(true);
    setResult(null);
    setDocxReport('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setResult(data.analysis);
        if (data.docxReport) {
          setDocxReport(data.docxReport);
        }
      } else {
        alert(data.error || 'เกิดปัญหาในการตรวจเช็ก');
      }
    } catch (err) {
      alert('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์หลังบ้านได้ครับ');
    } finally {
      setLoading(false);
    }
  };

  const downloadDocxReport = () => {
    const link = document.createElement('a');
    link.href = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${docxReport}`;
    link.download = `รายงานแจ้งจุดแก้ไขบทความ_${file.name.replace('.pdf', '')}.docx`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans">
      <header className="bg-gradient-to-r from-pink-800 to-rose-950 text-white py-8 shadow-lg text-center">
        <h1 className="text-2xl md:text-3xl font-bold">ระบบช่วยตรวจสอบข้อกำหนดและจัดหน้าเล่มวารสารพยาบาล จุฬาฯ</h1>
        <p className="text-sm mt-2 opacity-85">กองบรรณาธิการตรวจประเมินด้วย AI ตามเกณฑ์ Checklist 4.1 - 4.18</p>
      </header>

      <main className="max-w-5xl mx-auto py-10 px-4">
        {/* ส่วนอัปโหลดไฟล์ */}
        <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200 mb-8 transition-all hover:shadow-lg">
          <h2 className="text-lg font-bold mb-4 text-pink-800 flex items-center gap-2">
            <span>📤</span> ส่งไฟล์บทความวิจัยต้นฉบับเข้าตรวจสอบ (PDF)
          </h2>
          <div className="flex flex-col md:flex-row items-center gap-4 justify-between bg-slate-50 p-4 rounded-lg border border-dashed border-slate-300">
            <input 
              type="file" 
              accept=".pdf" 
              onChange={handleFileChange}
              className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-pink-800 file:text-white hover:file:bg-pink-900 cursor-pointer w-full md:w-auto"
            />
            <button
              onClick={handleUpload}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-8 rounded-md disabled:bg-slate-300 w-full md:w-auto transition-all transform active:scale-95 shadow"
            >
              {loading ? '🔮 กำลังส่งตรวจระบบวิชาการ...' : 'เริ่มตรวจสอบคุณภาพเล่ม'}
            </button>
          </div>
        </div>

        {/* แสดงผลวิเคราะห์หลังจากวิเคราะห์เสร็จสิ้น */}
        {result && (
          <div className="space-y-8 animate-fadeIn">
            {/* กล่องสถานะผ่านหรือไม่ผ่านเกณฑ์ */}
            <div className={`p-6 rounded-xl text-white shadow-md ${result.passedChecklist ? 'bg-emerald-600' : 'bg-rose-600'}`}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold">
                    {result.passedChecklist ? '🎉 ตรวจสอบผ่านเกณฑ์เบื้องต้นตาม Checklist ครบถ้วน!' : '🔴 บทความมีจุดที่ต้องการปรับปรุงแก้ไขก่อนเผยแพร่'}
                  </h3>
                  <p className="mt-2 text-sm opacity-90">
                    ระบบได้อัปโหลดไฟล์จัดส่งเข้าเก็บในเซิร์ฟเวอร์ Google Cloud Storage (us-central1) เรียบร้อยแล้วเพื่อความปลอดภัย
                  </p>
                </div>
                {!result.passedChecklist && docxReport && (
                  <button
                    onClick={downloadDocxReport}
                    className="bg-white text-rose-800 hover:bg-slate-100 font-bold py-2 px-5 rounded-lg transition-all shadow-md shrink-0 border border-transparent hover:border-white"
                  >
                    📥 ดาวน์โหลดใบส่งคืนแก้ไข (.docx)
                  </button>
                )}
              </div>
            </div>

            {/* ข้อมูลทั่วไปของไฟล์ที่ส่งตรวจ */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
              <h4 className="text-md font-bold mb-4 border-b pb-2 text-slate-700">📌 รายละเอียดเบื้องต้นของบทความ</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-600">
                <p><strong>ชื่อภาษาไทย (TH):</strong> {result.titleTh || 'ไม่พบชื่อ'}</p>
                <p><strong>ชื่อภาษาอังกฤษ (EN):</strong> {result.titleEn || 'ไม่พบชื่อ'}</p>
                <p><strong>ผู้นิพนธ์ต้นฉบับ:</strong> {result.authors || 'ไม่ระบุ'}</p>
                <p>
                  <strong>ประเภทเอกสารการประเมิน: </strong> 
                  <span className="font-semibold text-indigo-600">
                    {result.isResearchArticle ? 'บทความวิจัย (Research - ตรวจสอบเกณฑ์ 18 ข้อ)' : 'บทความวิชาการ (Academic - ยกเว้นเกณฑ์ 4.10-4.14)'}
                  </span>
                </p>
              </div>
            </div>

            {/* ตารางประเมินผล Checklist 4.1 - 4.18 ทั้งหมด */}
            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 p-4 border-b border-slate-200">
                <h4 className="font-bold text-pink-900">📋 ตารางผลการตรวจสอบของกองบรรณาธิการวารสาร</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                      <th className="py-3 px-4 font-bold w-20 text-center">ข้อที่</th>
                      <th className="py-3 px-4 font-bold">สรุปรายละเอียดจากใบเช็คลิสต์และเกณฑ์วารสาร</th>
                      <th className="py-3 px-4 font-bold w-32 text-center">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.checklistResults.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-center text-slate-500">{r.item}</td>
                        <td className="py-3.5 px-4 text-slate-600 leading-relaxed">{r.feedback}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold w-20 text-center ${
                            r.status === 'PASS' ? 'bg-emerald-100 text-emerald-700' :
                            r.status === 'FAIL' ? 'bg-rose-100 text-rose-700' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ส่วนคำสะกดผิดและเอกสารอ้างอิง */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* ตรวจจับคำสะกดผิด */}
              <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
                <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <span>✍️</span> จุดสะกดคำผิดในเล่ม
                </h4>
                {result.spellingErrors.length === 0 ? (
                  <div className="p-4 bg-emerald-50 text-emerald-700 rounded-lg text-sm text-center font-medium">
                    ยินดีด้วย! ไม่พบการสะกดคำผิดในเอกสารชุดนี้เลยครับ
                  </div>
                ) : (
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
                    {result.spellingErrors.map((err, idx) => (
                      <div key={idx} className="p-3 bg-rose-50 border-l-4 border-rose-500 rounded-r text-sm">
                        <span className="line-through text-slate-400 font-mono">{err.original}</span>
                        <span className="mx-2 text-slate-400">→</span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono">{err.correction}</span>
                        <p className="text-xs text-slate-500 mt-1 italic">...{err.context}...</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* สไตล์อ้างอิงแวนคูเวอร์ */}
              <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200">
                <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <span>📖</span> การจัดรูปแบบอ้างอิง (Vancouver Style)
                </h4>
                <div className="bg-slate-950 p-4 rounded-lg text-xs font-mono text-emerald-400 max-h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-slate-800">
                  {result.vancouverFormatted || 'ไม่พบรายการอ้างอิงเอกสารในบทความชุดนี้'}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}