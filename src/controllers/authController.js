// ─────────────────────────────────────────────
// src/controllers/authController.js  —  Kimlik Doğrulama İşlemleri
// ─────────────────────────────────────────────
const User = require('../models/User');
const Category = require('../models/Category');
const generateToken = require('../utils/generateToken');
const { sendSuccess, sendError } = require('../utils/sendResponse');

// Yeni kullanıcı kayıt olduğunda oluşturulacak varsayılan kategoriler
const DEFAULT_CATEGORIES = [
  { name: 'Yiyecek & İçecek', icon: '🛒', color: '#43e97b' },
  { name: 'Ulaşım', icon: '🚌', color: '#38b2ff' },
  { name: 'Faturalar', icon: '💡', color: '#f7971e' },
  { name: 'Sağlık', icon: '💊', color: '#ff4b5c' },
  { name: 'Eğlence', icon: '🎬', color: '#a855f7' },
  { name: 'Giyim', icon: '👗', color: '#ec4899' },
  { name: 'Eğitim', icon: '📚', color: '#14b8a6' },
  { name: 'Diğer', icon: '📦', color: '#6c63ff' },
];

// ── @route  POST /api/auth/register ──────────
// ── @desc   Yeni kullanıcı kaydı ─────────────
// ── @access Herkese açık ──────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password, currency } = req.body;

    // E-posta zaten kayıtlı mı?
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 400, 'Bu e-posta adresi zaten kayıtlı');
    }

    // Kullanıcıyı oluştur
    const user = await User.create({ name, email, password, currency });

    // Yeni kullanıcıya varsayılan kategorileri oluştur
    const defaultCats = DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      user: user._id,
      isDefault: true,
    }));
    await Category.insertMany(defaultCats);

    // Token üret ve yanıt gönder
    const token = generateToken(user._id);

    return sendSuccess(res, 201, 'Kayıt başarılı', { user, token });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  POST /api/auth/login ─────────────
// ── @desc   Kullanıcı girişi ──────────────────
// ── @access Herkese açık ──────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Kullanıcıyı şifreyle birlikte getir (select: false olduğu için +password gerekiyor)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return sendError(res, 401, 'E-posta veya şifre hatalı');
    }

    // Şifreyi karşılaştır
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 401, 'E-posta veya şifre hatalı');
    }

    const token = generateToken(user._id);

    // Yanıtta şifre gönderilmesin
    user.password = undefined;

    return sendSuccess(res, 200, 'Giriş başarılı', { user, token });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  GET /api/auth/me ─────────────────
// ── @desc   Giriş yapmış kullanıcı bilgisi ───
// ── @access Korumalı (JWT gerekli) ───────────
const getMe = async (req, res) => {
  try {
    // req.user authMiddleware tarafından eklendi
    const user = await User.findById(req.user._id);
    return sendSuccess(res, 200, 'Kullanıcı bilgisi', user);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  PUT /api/auth/me ─────────────────
// ── @desc   Profil güncelle ───────────────────
// ── @access Korumalı ─────────────────────────
const updateMe = async (req, res) => {
  try {
    const { name, currency, monthlyBudget } = req.body;

    // Sadece güvenli alanların güncellenmesine izin ver
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name, currency, monthlyBudget },
      { new: true, runValidators: true }
    );

    return sendSuccess(res, 200, 'Profil güncellendi', updatedUser);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  PUT /api/auth/password ───────────
// ── @desc   Şifre değiştir ───────────────────
// ── @access Korumalı ─────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return sendError(res, 400, 'Mevcut şifre hatalı');
    }

    user.password = newPassword;
    await user.save(); // pre('save') hook şifreyi otomatik hashler

    return sendSuccess(res, 200, 'Şifre başarıyla değiştirildi');
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

module.exports = { register, login, getMe, updateMe, changePassword };
