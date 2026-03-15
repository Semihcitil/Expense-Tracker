// ─────────────────────────────────────────────
// src/server.js  —  Sunucu Başlatma Noktası
// ─────────────────────────────────────────────
require('dotenv').config(); // .env dosyasını yükle — EN BAŞTA olmalı!

const { validateEnv, PORT } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

// Ortam değişkenlerini doğrula
validateEnv();

// MongoDB'ye bağlan, ardından sunucuyu başlat
const startServer = async () => {
  await connectDB();

  // BURAYI DEĞİŞTİRDİK: PORT'tan sonra '0.0.0.0' ekledik
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log('─────────────────────────────────────');
    console.log(`🚀 Sunucu ağa açıldı!`);
    console.log(`📱 Telefondan API adresi: http://172.20.10.14:${PORT}`);
    console.log(`📦 Ortam: ${process.env.NODE_ENV}`);
    console.log('─────────────────────────────────────');
  });


  // Beklenmedik hatalar için güvenli kapatma
  process.on('unhandledRejection', (err) => {
    console.error('❌ İşlenmeyen Promise Hatası:', err.message);
    server.close(() => process.exit(1));
  });

  process.on('SIGTERM', () => {
    console.log('👋 SIGTERM alındı. Sunucu kapatılıyor...');
    server.close(() => process.exit(0));
  });
};

startServer();
