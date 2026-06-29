'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Save, ArrowLeft, RefreshCw, Sparkles, HelpCircle } from 'lucide-react';

export default function JournalEditorStudio() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id;

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('layout');

  // ค่า Layout สำหรับการพรีวิวระยะขอบ
  const [fontSize, setFontSize] = useState('14px');
  const [fontFamily, setFontFamily] = useState('Sarabun');
  const [marginTop, setMarginTop] = useState('2.5cm');
  const [marginBottom, setMarginBottom] = useState('2.5cm');
  const [marginLeft, setMarginLeft] = useState('2.5cm');
  const [marginRight, setMarginRight] = useState('2.0cm');
  const [columns, setColumns] = useState(2); 

  const [pageNumber, setPageNumber] = useState(1);

  const loadArticle = async () => {
    try {
      const res = await fetch(`/api/articles/${articleId}`);
      if (res.ok) {
        const data = await res.json();
        setArticle(data);
        const settings = data.layoutSettings;
        if (settings) {
          setFontSize(settings.fontSize || '14px');
          setFontFamily(settings.fontFamily || 'Sarabun');
          setMarginTop(settings.marginTop || '2.5cm');
          setMarginBottom(settings.marginBottom || '2.5cm');
          setMarginLeft(settings.marginLeft || '2.5cm');
          setMarginRight(settings.marginRight || '2.0cm');
          setColumns(settings.columns || 2);
        }
      }
    } catch (err) {
      console.error('เรียกข้อมูลบทความล้มเหลว', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (articleId) loadArticle();
  }, [articleId]);

  // ฟังก์ชั่นส่งไปให้ API ทำการแปลงด้วย AI
  const handleAiAction = async (actionType) => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId, action: actionType })
      });
      if (res.ok) {
        alert(actionType === 'spellcheck' 
          ? 'AI ตรวจสอบและแก้ไขคำที่มักสะกดผิดแล้ว! จุดที่ได้รับการแก้ไขจะแสดงเป็นไฮไลท์สีเหลืองในหน้าคู่พรีวิว'
          : 'AI ปรับปรุงและแปลงรายการอ้างอิงเป็นสไตล์ Vancouver สำเร็จแล้วค่ะ!'
        );
        loadArticle(); // รีโหลดข้อมูลสดจาก Supabase เพื่ออัปเดตหน้าพรีวิวให้เห็นผลทันที
      } else {
        const resData = await res.json();
        alert(`เกิดข้อผิดพลาด: ${resData.error}`);
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมโยงเครือข่าย AI');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/articles/${articleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layoutSettings: { fontSize, fontFamily, marginTop, marginBottom, marginLeft, marginRight, columns }
        }),
      });
      if (res.ok) alert('บันทึกรูปเล่มจัดพารามิเตอร์วารสารสำเร็จแล้วค่ะ!');
    } catch (err) {
      alert('การบันทึกข้อมูลล้มเหลว');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <RefreshCw className="h-8 w-8 animate-spin text-pink-700" />
      </div>
    );
  }

  const isEvenPage = pageNumber % 2 === 0;

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-100">

      {/* Header Controller */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
        <div className="flex items-center space-x-4">
          <button onClick={() => router.push('/')} className="rounded-full p-2 hover:bg-slate-100 transition">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-sm font-bold text-slate-850 truncate max-w-md">{article.titleTh}</h1>
            <p className="text-xs text-pink-700 font-bold flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" /> เครื่องมือจัดเล่มและตรวจอักษรระบบ AI
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={handleSaveSettings} disabled={saving} className="bg-pink-700 hover:bg-pink-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition">
            {saving ? 'กำลังบันทึกพารามิเตอร์...' : 'บันทึกรูปเล่มวารสาร'}
          </button>
        </div>
      </header>

      {/* Workspace */}
      <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden">

        {/* Sidebar Controls */}
        <aside className="w-[340px] border-r bg-white p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <div className="flex border-b pb-2">
              <button onClick={() => setActiveTab('layout')} className={`flex-1 text-center text-xs font-bold pb-2 border-b-2 transition ${activeTab === 'layout' ? 'border-pink-700 text-pink-700' : 'border-transparent text-slate-400'}`}>ระยะขอบเล่ม</button>
              <button onClick={() => setActiveTab('ai')} className={`flex-1 text-center text-xs font-bold pb-2 border-b-2 transition ${activeTab === 'ai' ? 'border-pink-700 text-pink-700' : 'border-transparent text-slate-400'} flex items-center justify-center gap-1`}>
                <Sparkles className="h-3.5 w-3.5" /> บริการตรวจ AI
              </button>
            </div>

            {/* TAB 1: Layout Settings */}
            {activeTab === 'layout' && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">ฟอนต์แสดงผล</label>
                  <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="w-full border rounded p-2 bg-white">
                    <option value="Sarabun">Sarabun (TH Sarabun New)</option>
                    <option value="serif">Serif (สไตล์สากลอังกฤษ)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">ขนาดฟอนต์เนื้อหา</label>
                  <select value={fontSize} onChange={(e) => setFontSize(e.target.value)} className="w-full border rounded p-2 bg-white">
                    <option value="12px">12px</option>
                    <option value="14px">14px (มาตรฐาน)</option>
                    <option value="16px">16px</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">ระยะขอบบน</label>
                    <input type="text" value={marginTop} onChange={(e) => setMarginTop(e.target.value)} className="w-full border rounded p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">ระยะขอบล่าง</label>
                    <input type="text" value={marginBottom} onChange={(e) => setMarginBottom(e.target.value)} className="w-full border rounded p-2" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">ระยะขอบซ้าย</label>
                    <input type="text" value={marginLeft} onChange={(e) => setMarginLeft(e.target.value)} className="w-full border rounded p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">ระยะขอบขวา</label>
                    <input type="text" value={marginRight} onChange={(e) => setMarginRight(e.target.value)} className="w-full border rounded p-2" />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">คอลัมน์ร่างเนื้อหา</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setColumns(1)} className={`py-1.5 border rounded transition ${columns === 1 ? 'border-pink-700 bg-pink-50 font-bold text-pink-700' : 'bg-white'}`}>หน้าเดี่ยว</button>
                    <button onClick={() => setColumns(2)} className={`py-1.5 border rounded transition ${columns === 2 ? 'border-pink-700 bg-pink-50 font-bold text-pink-700' : 'bg-white'}`}>2 คอลัมน์ (ตามรูปเล่มจริง)</button>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">สลับหน้าเพื่อดูหน้าคู่-หน้าคี่</label>
                  <div className="flex space-x-2">
                    <button onClick={() => setPageNumber(1)} className={`flex-1 py-1.5 border rounded transition ${pageNumber === 1 ? 'bg-slate-150 font-bold text-slate-700' : 'bg-white'}`}>หน้า 1 (คี่)</button>
                    <button onClick={() => setPageNumber(2)} className={`flex-1 py-1.5 border rounded transition ${pageNumber === 2 ? 'bg-slate-150 font-bold text-slate-700' : 'bg-white'}`}>หน้า 2 (คู่)</button>
                    <button onClick={() => setPageNumber(3)} className={`flex-1 py-1.5 border rounded transition ${pageNumber === 3 ? 'bg-slate-150 font-bold text-slate-700' : 'bg-white'}`}>หน้า 3 (อ้างอิง)</button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: AI Helpers */}
            {activeTab === 'ai' && (
              <div className="space-y-4 text-xs">
                <div className="bg-slate-50 border border-pink-100 p-4 rounded-xl space-y-3">
                  <div className="flex items-center gap-1.5 text-pink-800 font-bold">
                    <Sparkles className="h-4 w-4 text-pink-700 animate-pulse" />
                    <span>ตัวช่วยวิเคราะห์ข้อความอัจฉริยะ</span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    ใช้ปัญญาประดิษฐ์จาก Gemini AI ช่วยตรวจข้อเขียนพยาบาล และจัดวรรณกรรมเป็นรูปแบบสากล
                  </p>

                  <button 
                    onClick={() => handleAiAction('spellcheck')} 
                    disabled={aiLoading} 
                    className="w-full bg-slate-950 hover:bg-slate-900 text-white font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  >
                    {aiLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-pink-400" />}
                    ตรวจทานและแก้สะกดคำพยาบาล
                  </button>

                  <button 
                    onClick={() => handleAiAction('vancouver')} 
                    disabled={aiLoading} 
                    className="w-full bg-pink-700 hover:bg-pink-800 text-white font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition shadow-sm disabled:opacity-50"
                  >
                    {aiLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-yellow-300" />}
                    จัดอ้างอิงเป็นสไตล์ Vancouver
                  </button>
                </div>

                <div className="p-3 border rounded-xl space-y-2 bg-slate-50">
                  <span className="font-bold text-slate-700 block text-[10px]">คู่มือสัญลักษณ์สี:</span>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded block"></span>
                    <span className="text-[10px] text-slate-500">ข้อความที่ AI ตรวจจับคำสะกดผิดและแก้ไขให้</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="text-center text-[10px] text-slate-400">สถาบันวิจัยพยาบาล พ.ศ. 2569</div>
        </aside>

        {/* Live Preview simulated A4 paper */}
        <main className="flex-1 overflow-y-auto p-6 flex justify-center">
          <div 
            className="w-[794px] bg-white shadow-xl relative border flex flex-col justify-between transition-all"
            style={{
              fontFamily: fontFamily === 'Sarabun' ? '"Sarabun", sans-serif' : 'serif',
              fontSize: fontSize,
              paddingTop: marginTop,
              paddingBottom: marginBottom,
              paddingLeft: marginLeft,
              paddingRight: marginRight,
              minHeight: '1123px' // สัดส่วนขนาดหน้ากระดาษ A4
            }}
          >
            {/* Stamp หัวกระดาษ: ตรวจสอบและสลับซ้าย-ขวาอย่างเหมาะสมตามหน้าที่เป็นหน้าคู่-คี่ */}
            <div className="absolute top-4 left-6 right-6 border-b pb-1 flex items-center text-[10px] text-slate-500 font-semibold justify-between">
              {isEvenPage ? (
                <>
                  <div className="flex items-center space-x-1.5">
                    <span className="bg-slate-900 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[9px]">{pageNumber}</span>
                    <span>Journal of Nursing Research, Innovation, and Health Vol. 38 No. 1 January - June 2026</span>
                  </div>
                  <span></span>
                </>
              ) : (
                <>
                  <span>วารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ ปีที่ 38 ฉบับที่ 1 มกราคม - มิถุนายน พ.ศ. 2569</span>
                  <span className="bg-slate-900 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[9px]">{pageNumber}</span>
                </>
              )}
            </div>

            {/* ส่วนนำเสนอเนื้อหาวารสาร */}
            <div className="mt-8 flex-1 flex flex-col justify-between">

              {pageNumber === 1 && (
                /* หน้า 1: แสดงข้อมูลหัวเรื่อง, บทคัดย่อสองภาษา และผู้แต่ง */
                <div className="space-y-4">
                  <span className="text-xs font-bold text-slate-800 block border-b pb-1 mb-2">บทความวิชาการ</span>
                  <h1 className="text-lg font-bold text-center leading-normal text-slate-900">{article.titleTh}</h1>
                  <h2 className="text-xs font-semibold italic text-slate-500 text-center leading-relaxed mb-4">{article.titleEn}</h2>
                  <p className="text-center text-xs font-bold text-slate-700 mb-6">{article.authors}</p>

                  {article.abstractTh && (
                    <div className="border border-slate-100 bg-slate-50 p-4 rounded-lg text-justify text-xs text-slate-700 leading-relaxed">
                      <div className="text-center font-bold mb-1.5">บทคัดย่อ</div>
                      <p className="indent-6">{article.abstractTh}</p>
                      <p className="font-bold mt-2 text-slate-900">คำสำคัญ: <span className="font-normal">{article.keywordTh}</span></p>
                    </div>
                  )}

                  {article.abstractEn && (
                    <div className="border border-slate-100 bg-slate-50 p-4 rounded-lg text-justify text-xs text-slate-600 leading-relaxed italic">
                      <div className="text-center font-bold mb-1.5 not-italic">ABSTRACT</div>
                      <p className="indent-6">{article.abstractEn}</p>
                      <p className="font-bold mt-2 text-slate-900 not-italic">Keyword: <span className="font-normal italic">{article.keywordEn}</span></p>
                    </div>
                  )}
                </div>
              )}

              {pageNumber === 2 && (
                /* หน้า 2: แสดงประวัติเวลา และร่างข้อมูลเนื้อหาหลักที่ผสานไฮไลท์สีเหลืองเมื่อ AI แก้ไขคำผิด */
                <div>
                  <div className="border-y py-1.5 text-[10px] text-slate-500 flex justify-between mb-4 border-slate-200">
                    <span><strong>Received:</strong> {article.receivedAt}</span>
                    <span><strong>Revised:</strong> {article.revisedAt}</span>
                    <span><strong>Accepted:</strong> {article.acceptedAt}</span>
                  </div>

                  {article.extractedContent ? (
                    <div 
                      style={{ columnCount: columns, columnGap: '1.5rem' }} 
                      className="text-xs text-justify leading-relaxed article-body-text"
                      dangerouslySetInnerHTML={{ __html: article.extractedContent }}
                    />
                  ) : (
                    <p className="text-xs text-slate-400 italic">ไม่พบบทความร่างเริ่มต้น</p>
                  )}
                </div>
              )}

              {pageNumber === 3 && (
                /* หน้า 3: แสดงรายการ References ที่ AI จัดรูปแบบสไตล์ Vancouver */
                <div className="space-y-4">
                  <h3 className="font-bold text-xs text-slate-900 border-b pb-1">รายการเอกสารอ้างอิง (References)</h3>

                  {article.referencesFormatted ? (
                    <div 
                      className="text-xs text-justify leading-relaxed vancouver-list"
                      dangerouslySetInnerHTML={{ __html: article.referencesFormatted }}
                    />
                  ) : (
                    <div className="space-y-3">
                      <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-amber-800 text-[11px] flex gap-1.5">
                        <HelpCircle className="h-4 w-4 shrink-0" />
                        <span>เอกสารขณะนี้ยังอยู่ในฟอร์แมตดิบ กรุณากดปุ่ม <strong>"จัดเอกสารอ้างอิงเป็น Vancouver"</strong> ในแท็บบริการ AI ด้านซ้ายเพื่อเรียงลำดับให้เป็นระเบียบค่ะ</span>
                      </div>
                      <pre className="text-[11px] bg-slate-50 p-4 rounded-lg whitespace-pre-wrap text-slate-600 font-mono">
                        {article.referencesRaw || 'ไม่พบอ้างอิงที่ระบุ'}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* เชิงอรรถท้ายกระดาษ (Footnote) สำหรับแสดงข้อมูลรายละเอียดผู้แต่งในหน้าคี่ที่ 1 */}
              {pageNumber === 1 && (
                <div className="border-t pt-2 text-[10px] text-slate-500 space-y-1 mt-6 border-slate-200">
                  <p className="leading-normal">* ผู้เขียนหลัก: {article.authorAffiliation || 'ไม่ได้ระบุสังกัดหน่วยงาน'}</p>
                  <p>E-mail: {article.correspondingEmail || 'ไม่ได้ระบุอีเมลประสานงาน'}</p>
                  <p className="border-t pt-1 italic text-slate-450 text-[9px] border-slate-100">วารสารการวิจัยทางการพยาบาล นวัตกรรม และสุขภาพ ปี 2569,38(1) : 1-19</p>
                </div>
              )}

            </div>
          </div>
        </main>

      </div>
    </div>
  );
}
