// ─────────────────────────────────────────────
// src/controllers/categoryController.js  —  Kategori Yönetimi
// ─────────────────────────────────────────────
const Category = require('../models/Category');
const Expense = require('../models/Expense');
const { sendSuccess, sendError } = require('../utils/sendResponse');

// ── @route  GET /api/categories ─────────────
// ── @desc   Kullanıcının kategorilerini listele
// ── @access Korumalı ─────────────────────────
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ user: req.user._id }).sort({ name: 1 });
    return sendSuccess(res, 200, 'Kategoriler listelendi', categories);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  GET /api/categories/:id ─────────
// ── @desc   Tek kategori getir ───────────────
// ── @access Korumalı ─────────────────────────
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, user: req.user._id });

    if (!category) return sendError(res, 404, 'Kategori bulunamadı');

    return sendSuccess(res, 200, 'Kategori getirildi', category);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  POST /api/categories ────────────
// ── @desc   Yeni kategori oluştur ───────────
// ── @access Korumalı ─────────────────────────
const createCategory = async (req, res) => {
  try {
    const { name, icon, color } = req.body;

    // Aynı isimde kategori var mı?
    const existing = await Category.findOne({ name, user: req.user._id });
    if (existing) {
      return sendError(res, 400, `"${name}" adında bir kategori zaten var`);
    }

    const category = await Category.create({ name, icon, color, user: req.user._id });

    return sendSuccess(res, 201, 'Kategori oluşturuldu', category);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  PUT /api/categories/:id ─────────
// ── @desc   Kategori güncelle ────────────────
// ── @access Korumalı ─────────────────────────
const updateCategory = async (req, res) => {
  try {
    const { name, icon, color } = req.body;

    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { name, icon, color },
      { new: true, runValidators: true }
    );

    if (!category) return sendError(res, 404, 'Kategori bulunamadı');

    return sendSuccess(res, 200, 'Kategori güncellendi', category);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  DELETE /api/categories/:id ──────
// ── @desc   Kategori sil ─────────────────────
// ── @access Korumalı ─────────────────────────
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, user: req.user._id });

    if (!category) return sendError(res, 404, 'Kategori bulunamadı');

    // Varsayılan kategoriler silinemez
    if (category.isDefault) {
      return sendError(res, 400, 'Varsayılan kategoriler silinemez');
    }

    // Bu kategoriye bağlı giderleri "Diğer" kategorisine taşı
    const defaultCategory = await Category.findOne({ user: req.user._id, isDefault: true, name: 'Diğer' });
    if (defaultCategory) {
      await Expense.updateMany(
        { category: req.params.id, user: req.user._id },
        { category: defaultCategory._id }
      );
    }

    await category.deleteOne();

    return sendSuccess(res, 200, 'Kategori silindi. Bağlı giderler "Diğer" kategorisine taşındı.');
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

module.exports = { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
