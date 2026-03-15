// ─────────────────────────────────────────────
// src/utils/sendResponse.js  —  Standart Yanıt Yardımcısı
// ─────────────────────────────────────────────

/**
 * Başarılı yanıt gönder
 * @param {Object} res - Express response nesnesi
 * @param {number} statusCode - HTTP durum kodu
 * @param {string} message - Açıklama mesajı
 * @param {*} data - Yanıt verisi
 * @param {Object} meta - Sayfalama gibi ek bilgiler (opsiyonel)
 */
const sendSuccess = (res, statusCode = 200, message = 'İşlem başarılı', data = null, meta = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  if (meta !== null) response.meta = meta;
  return res.status(statusCode).json(response);
};

/**
 * Hata yanıtı gönder
 * @param {Object} res - Express response nesnesi
 * @param {number} statusCode - HTTP durum kodu
 * @param {string} message - Hata mesajı
 * @param {*} errors - Doğrulama hataları (opsiyonel)
 */
const sendError = (res, statusCode = 500, message = 'Sunucu hatası', errors = null) => {
  const response = { success: false, error: message };
  if (errors !== null) response.errors = errors;
  return res.status(statusCode).json(response);
};

module.exports = { sendSuccess, sendError };
