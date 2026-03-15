// ─────────────────────────────────────────────
// src/middleware/validateMiddleware.js  —  İstek Doğrulama Kuralları
// ─────────────────────────────────────────────
const { body, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/sendResponse');

// Doğrulama hatalarını yakala ve yanıt gönder
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 400, 'Doğrulama hatası', errors.array());
  }
  next();
};

// ── Kullanıcı Kayıt Kuralları ─────────────────
const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('İsim zorunludur')
    .isLength({ min: 2, max: 50 }).withMessage('İsim 2-50 karakter arasında olmalı'),
  body('email')
    .trim()
    .notEmpty().withMessage('E-posta zorunludur')
    .isEmail().withMessage('Geçerli bir e-posta girin')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Şifre zorunludur')
    .isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalı'),
  handleValidationErrors,
];

// ── Kullanıcı Giriş Kuralları ─────────────────
const loginRules = [
  body('email').trim().notEmpty().withMessage('E-posta zorunludur').isEmail().withMessage('Geçerli e-posta girin'),
  body('password').notEmpty().withMessage('Şifre zorunludur'),
  handleValidationErrors,
];

// ── Gider Oluşturma Kuralları ─────────────────
const createExpenseRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Başlık zorunludur')
    .isLength({ max: 100 }).withMessage('Başlık en fazla 100 karakter'),
  body('amount')
    .notEmpty().withMessage('Tutar zorunludur')
    .isFloat({ min: 0.01 }).withMessage('Tutar 0\'dan büyük olmalıdır'),
  body('category')
    .notEmpty().withMessage('Kategori zorunludur')
    .isMongoId().withMessage('Geçersiz kategori ID'),
  body('date')
    .notEmpty().withMessage('Tarih zorunludur')
    .isISO8601().withMessage('Geçerli tarih formatı: YYYY-MM-DD'),
  body('currency')
    .optional()
    .isIn(['TRY', 'USD', 'EUR', 'GBP']).withMessage('Geçersiz para birimi'),
  body('note')
    .optional()
    .isLength({ max: 500 }).withMessage('Not en fazla 500 karakter'),
  handleValidationErrors,
];

// ── Kategori Oluşturma Kuralları ──────────────
const createCategoryRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Kategori adı zorunludur')
    .isLength({ max: 40 }).withMessage('Kategori adı en fazla 40 karakter'),
  body('color')
    .optional()
    .matches(/^#([0-9A-F]{3}){1,2}$/i).withMessage('Geçerli bir hex renk kodu girin (örn: #FF5733)'),
  handleValidationErrors,
];

module.exports = {
  registerRules,
  loginRules,
  createExpenseRules,
  createCategoryRules,
};
