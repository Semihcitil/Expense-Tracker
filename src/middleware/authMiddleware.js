// ─────────────────────────────────────────────
// src/middleware/authMiddleware.js  —  JWT Kimlik Doğrulama
// ─────────────────────────────────────────────
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/env');
const { sendError } = require('../utils/sendResponse');

const protect = async (req, res, next) => {
  let token;

  // Header'dan Bearer token'ı al
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(res, 401, 'Bu işlem için giriş yapmanız gerekiyor');
  }

  try {
    // Token'ı doğrula
    const decoded = jwt.verify(token, JWT_SECRET);

    // Kullanıcıyı veritabanından getir (şifre hariç)
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(res, 401, 'Bu token\'a ait kullanıcı bulunamadı');
    }

    // Kullanıcıyı request nesnesine ekle
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return sendError(res, 401, 'Geçersiz token');
    }
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Token süresi dolmuş, lütfen tekrar giriş yapın');
    }
    return sendError(res, 500, 'Token doğrulama hatası');
  }
};

module.exports = { protect };
