'use client';

import { useState } from 'react';
import { CheckCircle, FileText, Upload, AlertCircle, Sparkles, Download, RefreshCw, Image as ImageIcon, Check, BookOpen, ChevronRight, Layout } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('landing'); // 'landing', 'checklist', หรือ 'compile'
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checklistResults, setChecklistResults] = useState(null);

  // ข้อมูลฟอร์มเทมเพลตประกอบเล่มทางการ (สไตล์คุณชลชญา)
  const [compileForm, setCompileForm] = useState({
    headerText: 'วารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ ปีที่ 38 ฉบับที่ 1 มกราคม - มิถุนายน พ.ศ. 2569',
    headerLogo: null,
    titleTh: 'สมรรถนะพยาบาลเฉพาะทางการบำบัดทดแทนไต: แนวทางการพัฒนาคุณภาพการดูแลผู้ป่วยโรคไตเรื้อรังระยะสุดท้าย',
    titleEn: 'RENAL REPLACEMENT THERAPY SPECIALIST NURSING COMPETENCIES: GUIDELINES FOR DEVELOPING THE QUALITY OF CARE FOR PATIENTS WITH END-STAGE RESEASE',
    authors: 'ชลชญา บุญจันทร์ตรี*   ณัฐชมนต์ วรพัฒน์วัชรกุล**',
    abstractTh: 'บทความวิชาการนี้เป็นการสังเคราะห์องค์ความรู้เกี่ยวกับสมรรถนะของพยาบาลเฉพาะทางการบำบัดทดแทนไตและแนวทางการพัฒนาคุณภาพการดูแลผู้ป่วยโรคไตเรื้อรังระยะสุดท้าย โดยทบทวนวรรณกรรมและเอกสารทางวิชาการที่เกี่ยวข้องทั้งในและต่างประเทศ รวมถึงแนวปฏิบัติทางคลินิกและมาตรฐานวิชาชีพพยาบาลเพื่อนำเสนอกรอบสมรรถนะหลักที่จำเป็นสำหรับพยาบาลเฉพาะทาง...',
    abstractEn: 'This academic article synthesizes key knowledge on the competencies of specialized nurses in renal replacement therapy and strategies for improving the quality of care for patients with end-stage renal disease. A review of relevant national and international literature, professional standards, and clinical practice guidelines was conducted to develop a core competency framework...',
    keywords: 'โรคไตวายเรื้อรังระยะสุดท้าย/การบำบัดทดแทนไต/สมรรถนะพยาบาล/คุณภาพการดูแล',
    mainContent: 'บทนำ\nนิยามของสมรรถนะ (Competency) เป็นปัจจัยในการทำงานที่เพิ่มขีดความสามารถในการแข่งขันให้แก่องค์กร โดยเฉพาะเพิ่มขีดความสามารถในการบริหารทรัพยากรมนุษย์เพราะสมรรถนะเป็นปัจจัยช่วยให้พัฒนาศักยภาพของบุคลากรเพื่อให้ส่งผลไปสู่การพัฒนาองค์กร McClelland ผู้บุกเบิกแนวคิดเรื่องสมรรถนะได้นิยามว่า “สมรรถนะ” คือ ลักษณะพื้นฐานของบุคคลที่มีความสัมพันธ์เชิงสาเหตุกับประสิทธิผลหรือผลการปฏิบัติงานที่เป็นเลิศในงาน...',
    references: '1. Somsri S. Journal of Nursing. 2026;12(3):45-50.\n2. Chonchaya B. Renal replacement nursing. 2026;38(1):1-19.'
  });

  // อัปโหลดตรวจและสกัดไฮไลท์ด้วย AI
  const handleChecklistUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setChecklistResults(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/check-article', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      setChecklistResults(data);
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการดึงข้อมูลตรวจสอบ');
    } finally {
      setLoading(false);
    }
  };

  // ดึงรายงานแก้ไข (.docx) ที่มีโครงสร้างตารางและไฮไลท์
  const downloadDocx = async (mode) => {
    try {
      const requestData = mode === 'report' 
        ? { 
            mode: 'report', 
            data: { 
              articleTitle: file?.name, 
              failedItems: checklistResults.failedItems, 
              failedSnippets: checklistResults.failedSnippets 
            } 
          }
        : { mode: 'compile', data: compileForm };

      const res = await fetch('/api/export-docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = mode === 'report' ? 'รายงานจุดผิดพลาดที่ต้องแก้ไข.docx' : `${compileForm.titleTh.substring(0, 20)}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert('กระบวนการผลิตไฟล์คำร้องล้มเหลว');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-gray-800 antialiased flex flex-col">

      {/* 🧭 Navbar หลักพร้อมปุ่มนำทางทั้ง 2 ฟังก์ชัน */}
      <nav className="bg-blue-950 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
          <button 
            onClick={() => setActiveTab('landing')}
            className="flex items-center space-x-2 text-left hover:opacity-90 transition"
          >
            <Sparkles className="text-yellow-400 w-6 h-6 animate-pulse" />
            <span className="font-bold text-lg tracking-wider">ระบบจัดเล่มและตรวจทานวารสาร</span>
          </button>
          
          <div className="flex space-x-4">
            <button 
              onClick={() => setActiveTab('checklist')}
              className={`px-4 py-2 rounded-lg font-medium text-xs md:text-sm transition ${activeTab === 'checklist' ? 'bg-blue-700 text-white' : 'hover:bg-blue-900 text-blue-200'}`}
            >
              1. ตรวจตาม Checklist
            </button>
            <button 
              onClick={() => setActiveTab('compile')}
              className={`px-4 py-2 rounded-lg font-medium text-xs md:text-sm transition ${activeTab === 'compile' ? 'bg-emerald-600 text-white' : 'hover:bg-blue-900 text-blue-200'}`}
            >
              2. จัดเล่มเข้า Template
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto p-6 w-full flex flex-col justify-center">

        {/* 🌟 หน้าแรก Landing Page มีปุ่มเลือกเข้าใช้งาน 2 ปุ่มตามโจทย์ต้องการ */}
        {activeTab === 'landing' && (
          <div className="py-12 space-y-12 animate-fade-in">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                แพลตฟอร์มพิจารณาและจัดเล่มบทความอัจฉริยะ
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-blue-950 tracking-tight leading-tight">
                พิจารณาเกณฑ์วารสารรวดเร็ว <br/>และเข้ารูปเล่มในคลิกเดียว
              </h1>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                ระบบจัดการบทความวิจัยและวิชาการเพื่อลงตีพิมพ์ใน <strong>วารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ</strong> ประเมินผลอัตโนมัติด้วย AI และแปลงไฟล์เวิร์ดสำเร็จรูปแบบไม่ต้องพึ่งพาระบบแมนนวล
              </p>
            </div>

            {/* โซนปุ่มขนาดใหญ่สำหรับ Landing Page */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* การ์ดนำทางที่ 1: ตรวจตาม Checklist */}
              <div 
                onClick={() => setActiveTab('checklist')}
                className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    1. ตรวจสอบตามเกณฑ์วารสาร (Checklist)
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    อัปโหลดไฟล์บทความของคุณเพื่อตรวจสอบโครงสร้างตารางข้อมูล ระบบจะจำแนกประเภทบทความโดยอัตโนมัติ พร้อมตรวจเช็คความถูกต้องและขีดไฮไลท์สีเหลืองในจุดที่ขัดต่อกฎของวารสาร
                  </p>
                </div>
                <div className="mt-8 flex items-center text-sm font-bold text-blue-600 group-hover:translate-x-2 transition-transform">
                  <span>เริ่มตรวจสอบเอกสาร</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </div>

              {/* การ์ดนำทางที่ 2: จัดเล่มเข้า Template */}
              <div 
                onClick={() => setActiveTab('compile')}
                className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-emerald-300 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Layout className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    2. จัดเล่มตามต้นแบบ (Compile Template)
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    เข้าหน้าประกอบรูปเล่มเพื่อป้อนข้อมูล ยื่นแก้ไขหัวกระดาษ โลโก้ ชื่อเรื่องสองภาษา รายละเอียดผู้นิพนธ์ และบทคัดย่อ เพื่อพรีวิวหน้ากระดาษ A4 เสมือนจริงและดาวน์โหลดเป็นไฟล์สำเร็จรูปแบบ .docx
                  </p>
                </div>
                <div className="mt-8 flex items-center text-sm font-bold text-emerald-600 group-hover:translate-x-2 transition-transform">
                  <span>เข้าหน้าประกอบรูปเล่ม</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* หน้า 1: ตรวจสอบ Checklist พร้อมไฮไลท์ข้อความผิดในหน้าเว็บบอร์ด */}
        {activeTab === 'checklist' && (
          <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-100 space-y-6 animate-fade-in">
            <div className="text-center max-w-2xl mx-auto">
              <h1 className="text-2xl font-extrabold text-blue-950">ตรวจความถูกต้องพร้อมไฮไลท์ข้อผิดพลาด</h1>
              <p className="text-gray-500 text-sm mt-2">
                เมื่ออัปโหลดไฟล์วารสาร ระบบจะวิเคราะห์หาโครงสร้างข้อมูลตาราง หากตรวจพบจะใช้กฎบทความวิจัย หากไม่มีจะใช้กฎบทความวิชาการตรวจสอบ 4.1-4.9 และ 4.15-4.18 ทันที
              </p>
            </div>

            <form onSubmit={handleChecklistUpload} className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50 hover:bg-slate-100 transition max-w-lg mx-auto">
              <input 
                type="file" 
                id="file-upload" 
                accept=".pdf,.docx,.doc" 
                onChange={(e) => setFile(e.target.files[0])} 
                className="hidden" 
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center space-y-3">
                <Upload className="w-12 h-12 text-blue-600" />
                <span className="text-sm font-semibold">{file ? file.name : 'อัปโหลดไฟล์วารสาร (.pdf, .docx) เพื่อเริ่มแกะรหัสข้อความ'}</span>
                <span className="text-xs text-gray-400">ระบบจะทำการตรวจสอบข้อกำหนดอย่างละเอียดและรวดเร็ว</span>
              </label>
              {file && (
                <button 
                  type="submit" 
                  disabled={loading}
                  className="mt-6 bg-blue-700 hover:bg-blue-800 text-white font-bold py-2.5 px-6 rounded-lg shadow-md flex items-center justify-center space-x-2 mx-auto"
                >
                  {loading ? <RefreshCw className="animate-spin" /> : <CheckCircle />}
                  <span>{loading ? 'กำลังระดม AI ตรวจสอบและเน้นไฮไลท์จุดผิด...' : 'เริ่มกระบวนการสแกนและประเมินผล'}</span>
                </button>
              )}
            </form>

            {/* ส่วนแสดงรายงานการตรวจสอบและการทำสี Highlight ข้อความ */}
            {checklistResults && (
              <div className="border-t pt-8 space-y-6 max-w-4xl mx-auto">
                <div className={`p-4 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${checklistResults.isPassed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                  <div className="flex items-center space-x-3">
                    {checklistResults.isPassed ? <CheckCircle className="text-green-600 w-8 h-8" /> : <AlertCircle className="text-red-600 w-8 h-8" />}
                    <div>
                      <h4 className="font-bold text-lg">
                        สถานะ: {checklistResults.isPassed ? 'ผ่านเกณฑ์ตรวจสอบสมบูรณ์!' : 'พบจุดที่ขัดแย้งกับกฎเกณฑ์ (ต้องดำเนินการปรับแก้ไข)'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        ประเภทบทความวิจัยที่จำแนกได้: <span className="font-bold text-blue-900">{checklistResults.articleType === 'research' ? 'บทความวิจัย (ตรวจเข้มข้น 4.1 - 4.18)' : 'บทความวิชาการ (ตรวจเฉพาะ 4.1-4.9 และ 4.15-4.18)'}</span>
                      </p>
                    </div>
                  </div>
                  {!checklistResults.isPassed && (
                    <button 
                      onClick={() => downloadDocx('report')}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded shadow-md flex items-center space-x-1 text-sm transition"
                    >
                      <Download className="w-4 h-4" />
                      <span>ดาวน์โหลดใบแก้ไขที่มีไฮไลท์ (.docx)</span>
                    </button>
                  )}
                </div>

                {/* แสดงโซนไฮไลท์ข้อความผิด (Highlights Area) */}
                {!checklistResults.isPassed && checklistResults.failedSnippets && checklistResults.failedSnippets.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-300 p-6 rounded-xl space-y-4">
                    <h3 className="text-sm font-extrabold text-yellow-800 uppercase tracking-wider flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse"></span>
                      <span>🔍 บัญชีจุดตรวจสอบที่ขัดต่อระเบียบ (Highlight Preview)</span>
                    </h3>

                    <div className="space-y-4">
                      {checklistResults.failedSnippets.map((snippet, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg border border-yellow-200 shadow-sm space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-extrabold text-red-700">จุดที่ {index + 1} (ขัดแย้งข้อที่ {snippet.checklistId})</span>
                            <span className="bg-yellow-100 text-yellow-800 font-bold px-2 py-0.5 rounded">ทำไฮไลท์สีเหลือง</span>
                          </div>

                          {/* กล่องข้อความทำไฮไลท์สีเหลือง */}
                          <div className="p-3 bg-slate-50 border-l-4 border-yellow-400 text-xs text-slate-700 leading-relaxed font-mono">
                            ข้อความเดิมในบทความ: <mark className="bg-yellow-200 px-1 py-0.5 rounded font-bold text-red-900">"{snippet.incorrectText}"</mark>
                          </div>

                          <p className="text-xs text-green-700 font-medium">
                            <span className="font-bold">💡 คำแนะนำเชิงบรรณาธิการ: </span> {snippet.correctFormatExplanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* สรุป Checklist ทีละหัวข้อหลัก */}
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-3">สรุปเกณฑ์การตรวจสอบแยกรายข้อ</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {checklistResults.allResults.map((item) => (
                      <div key={item.id} className={`p-4 rounded-lg border ${item.passed ? 'bg-slate-50 border-slate-200' : 'bg-red-50/50 border-red-200'}`}>
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-sm">ข้อกำหนดเกณฑ์ {item.id}</span>
                          <span className={`text-xs px-2 py-0.5 rounded font-bold ${item.passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {item.passed ? 'ผ่านเกณฑ์' : 'ไม่ผ่านเกณฑ์'}
                          </span>
                        </div>
                        {!item.passed && <p className="text-xs text-red-700 mt-2 font-medium">⚠️ {item.comment}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* หน้า 2: เข้าเล่มและดาวน์โหลดด้วยเทมเพลตคุณชลชญา */}
        {activeTab === 'compile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* ฝั่งฟอร์มสำหรับแก้งานเพื่อเข้าเล่ม */}
            <div className="lg:col-span-5 bg-white p-6 rounded-xl shadow-lg border border-slate-100 space-y-4 max-h-[85vh] overflow-y-auto">
              <h2 className="text-lg font-bold text-blue-950 flex items-center space-x-2 border-b pb-2">
                <FileText className="w-5 h-5 text-emerald-500" />
                <span>จัดองค์ประกอบของเอกสาร</span>
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">หัวกระดาษของเล่มวารสาร</label>
                  <input 
                    type="text" 
                    value={compileForm.headerText} 
                    onChange={(e) => setCompileForm({...compileForm, headerText: e.target.value})}
                    className="w-full border rounded p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">รูปโลโก้หัวกระดาษ</label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="file" 
                      id="logo-upload" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setCompileForm({...compileForm, headerLogo: reader.result});
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden" 
                    />
                    <label htmlFor="logo-upload" className="cursor-pointer bg-slate-100 hover:bg-slate-200 border p-2 rounded text-xs flex items-center space-x-1">
                      <ImageIcon className="w-4 h-4 text-slate-500" />
                      <span>คลิกเพื่ออัปโหลด</span>
                    </label>
                    {compileForm.headerLogo && <span className="text-[10px] text-green-600 font-semibold flex items-center"><Check className="w-3.5 h-3.5 mr-0.5" /> โหลดสำเร็จ</span>}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">ชื่อเรื่อง (ภาษาไทย)</label>
                  <input 
                    type="text" 
                    value={compileForm.titleTh} 
                    onChange={(e) => setCompileForm({...compileForm, titleTh: e.target.value})}
                    className="w-full border rounded p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">ชื่อเรื่อง (ภาษาอังกฤษ)</label>
                  <input 
                    type="text" 
                    value={compileForm.titleEn} 
                    onChange={(e) => setCompileForm({...compileForm, titleEn: e.target.value})}
                    className="w-full border rounded p-2 text-xs font-serif"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">ผู้เขียน และ การระบุเชิงอรรถ</label>
                  <input 
                    type="text" 
                    value={compileForm.authors} 
                    onChange={(e) => setCompileForm({...compileForm, authors: e.target.value})}
                    className="w-full border rounded p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">บทคัดย่อภาษาไทย</label>
                  <textarea 
                    rows="4" 
                    value={compileForm.abstractTh} 
                    onChange={(e) => setCompileForm({...compileForm, abstractTh: e.target.value})}
                    className="w-full border rounded p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Abstract (English)</label>
                  <textarea 
                    rows="4" 
                    value={compileForm.abstractEn} 
                    onChange={(e) => setCompileForm({...compileForm, abstractEn: e.target.value})}
                    className="w-full border rounded p-2 text-xs font-serif"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">คำสำคัญ (Keywords)</label>
                  <input 
                    type="text" 
                    value={compileForm.keywords} 
                    onChange={(e) => setCompileForm({...compileForm, keywords: e.target.value})}
                    className="w-full border rounded p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">เนื้อหาบทนำ (Introduction)</label>
                  <textarea 
                    rows="5" 
                    value={compileForm.mainContent} 
                    onChange={(e) => setCompileForm({...compileForm, mainContent: e.target.value})}
                    className="w-full border rounded p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">เอกสารอ้างอิง</label>
                  <textarea 
                    rows="3" 
                    value={compileForm.references} 
                    onChange={(e) => setCompileForm({...compileForm, references: e.target.value})}
                    className="w-full border rounded p-2 text-xs font-serif"
                  />
                </div>
              </div>
            </div>

            {/* ฝั่งพรีวิวหน้า A4 และดาวน์โหลดเป็น Word .docx เล่มจริง */}
            <div className="lg:col-span-7 flex flex-col space-y-4">
              <div className="bg-white p-4 rounded-xl shadow border border-slate-100 flex justify-between items-center">
                <span className="font-bold text-xs text-slate-700 flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>พรีวิวกระดาษ A4 เสมือนจริง</span>
                </span>
                <button 
                  onClick={() => downloadDocx('compile')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded shadow-md flex items-center space-x-1.5 text-xs transition"
                >
                  <Download className="w-4 h-4" />
                  <span>จัดเล่มสำเร็จแล้ว & โหลด .docx เล่มเต็ม</span>
                </button>
              </div>

              <div className="border border-slate-300 rounded-xl overflow-auto bg-slate-200 p-4 max-h-[75vh]">
                <div className="w-[210mm] min-h-[297mm] p-[20mm] bg-white mx-auto shadow-2xl text-justify font-sans">

                  {/* หัวกระดาษพรีวิว */}
                  <div className="border-b-2 border-double border-slate-400 pb-3 mb-6 flex justify-between items-center text-[10px] text-slate-500">
                    <div className="font-bold max-w-md">{compileForm.headerText}</div>
                    {compileForm.headerLogo ? (
                      <img src={compileForm.headerLogo} alt="Logo" className="w-10 h-10 object-contain" />
                    ) : (
                      <div className="w-8 h-8 bg-slate-100 border border-slate-300 rounded-full flex items-center justify-center font-bold text-xs">[โลโก้]</div>
                    )}
                  </div>

                  <div className="text-center space-y-2 mb-6">
                    <h1 className="text-sm font-extrabold text-slate-900 leading-tight">{compileForm.titleTh}</h1>
                    <h2 className="text-xs font-bold text-slate-700 italic font-serif leading-tight">{compileForm.titleEn}</h2>
                    <p className="text-[11px] text-slate-600 font-semibold">{compileForm.authors}</p>
                  </div>

                  {/* กล่องเทมเพลตสีเทาสำหรับแสดงบทคัดย่อสองภาษา */}
                  <div className="bg-slate-50 border border-slate-300 p-4 mb-4 text-xs space-y-3">
                    <div className="text-center font-bold text-slate-800">บทคัดย่อ</div>
                    <p className="text-slate-700 leading-relaxed text-indent">{compileForm.abstractTh}</p>

                    <div className="text-center font-bold font-serif text-slate-800">Abstract</div>
                    <p className="text-slate-600 leading-relaxed font-serif">{compileForm.abstractEn}</p>
                  </div>

                  <div className="text-xs mb-6">
                    <span className="font-bold">คำสำคัญ:</span> {compileForm.keywords}
                  </div>

                  <div className="text-xs space-y-2 leading-relaxed">
                    <h3 className="font-bold text-sm border-b pb-1">บทนำ</h3>
                    <p className="whitespace-pre-line">{compileForm.mainContent}</p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-300 text-xs">
                    <h3 className="font-bold text-sm mb-2 font-serif uppercase">เอกสารอ้างอิง (References)</h3>
                    <ol className="list-decimal list-inside space-y-1 font-serif text-[11px] text-slate-600">
                      {compileForm.references.split('\n').map((ref, idx) => (
                        <li key={idx} className="leading-normal">{ref.replace(/^\d+\.\s*/, '')}</li>
                      ))}
                    </ol>
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
