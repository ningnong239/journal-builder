import './globals.css'; 

export const metadata = {
  title: 'ระบบช่วยจัดเล่มและตรวจทานวารสาร',
  description: 'แพลตฟอร์มอำนวยความสะดวกการทำรูปเล่มและพิจารณาบทความตาม Checklist ด้วยระบบ Next.js และ Gemini AI',
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className="scroll-smooth">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="antialiased bg-slate-50 text-gray-800 selection:bg-yellow-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
