// ─────────────────────────────────────────────
// src/config/env.js  —  Ortam Değişkenleri Doğrulama
// ─────────────────────────────────────────────
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];

const validateEnv = () => {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(`❌ Eksik ortam değişkenleri: ${missing.join(', ')}`);
    console.error('   .env.example dosyasını kopyalayıp .env olarak kaydedin.');
    process.exit(1);
  }
};

module.exports = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  NODE_ENV: process.env.NODE_ENV || 'development',
  validateEnv,
};
