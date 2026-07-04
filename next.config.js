/** @type {import('next').NextConfig} */
const nextConfig = {
    // 1. ย้ายมาอยู่ที่ระดับบนสุดตามกฎของ Next.js 15/16 (ป้องกัน Warning เรื่อง Unrecognized key)
    serverExternalPackages: ['pdf-parse'],
  
    // 2. ประกาศ turbopack เป็นอ็อบเจกต์ว่างเพื่อบอก Next.js 16 (ที่เปิดใช้ Turbopack เป็นค่าเริ่มต้น) 
    // ให้รู้ว่าเราจงใจยินยอมทำงานร่วมกับโครงสร้าง webpack คอนฟิกข้างล่างนี้
    turbopack: {},
  
    // 3. ป้องกันข้อผิดพลาดของ Webpack ในกรณีที่มีการดึง API ฝั่ง Client
    webpack: (config, { isServer }) => {
      if (!isServer) {
        config.resolve.fallback = {
          ...config.resolve.fallback,
          fs: false,
          path: false,
          crypto: false,
        };
      }
      return config;
    },
  };
  
  module.exports = nextConfig;
  
  
