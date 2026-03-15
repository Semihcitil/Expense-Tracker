// ─────────────────────────────────────────────
// src/middleware/errorMiddleware.js  —  Merkezi Hata Yönetimi
// ─────────────────────────────────────────────

/**
 * 404 — Bulunamayan rotalar için
 */
const notFound = (req, res, next) => {
  const error = new Error(`Rota bulunamadı: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Genel hata yakalayıcı — tüm hatalar buraya düşer
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Sunucu hatası';

  // Mongoose: geçersiz ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Geçersiz ID formatı';
  }

  // Mongoose: duplicate key (benzersizlik ihlali)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Bu ${field} zaten kayıtlı`;
  }

  // Mongoose: validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    // Geliştirme ortamında stack trace göster
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
