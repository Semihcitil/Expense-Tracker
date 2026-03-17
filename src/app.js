// ─────────────────────────────────────────────
// src/app.js  —  Express Uygulama Kurulumu
// ─────────────────────────────────────────────
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Rotalar
const authRoutes     = require('./routes/authRoutes');
const expenseRoutes  = require('./routes/expenseRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const reportRoutes   = require('./routes/reportRoutes');

const app = express();

// ── Global Middleware ─────────────────────────
app.use(cors());                          // Tüm origin'lerden isteğe izin ver
app.use(express.json());                  // JSON body parse et
app.use(express.urlencoded({ extended: true }));

// Sadece geliştirme ortamında HTTP logları
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}
app.get('/', (req, res) => {
  res.redirect('/api/health'); // Ana sayfaya geleni sağlık kontrolüne yönlendir
});
// ── Sağlık Kontrol Endpoint'i ─────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Gider Takip API çalışıyor ✅',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ── API Rotaları ──────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/expenses',   expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reports',    reportRoutes);

// ── Hata Middleware (en sona yerleştirilmeli!) ─
app.use(notFound);
app.use(errorHandler);

module.exports = app;
