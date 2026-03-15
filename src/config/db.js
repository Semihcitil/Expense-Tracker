// ─────────────────────────────────────────────
// src/config/db.js  —  MongoDB Bağlantısı
// ─────────────────────────────────────────────
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 8+ için bu seçenekler gerekli değil ama açık bırakıyoruz
    });

    console.log(`✅ MongoDB Bağlandı: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Bağlantı Hatası: ${error.message}`);
    process.exit(1); // Bağlantı başarısız olursa uygulamayı durdur
  }
};

// Bağlantı kesilirse otomatik yeniden bağlan
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB bağlantısı kesildi. Yeniden bağlanılıyor...');
});

module.exports = connectDB;
