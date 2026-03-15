// ─────────────────────────────────────────────
// src/controllers/expenseController.js  —  Gider CRUD İşlemleri
// ─────────────────────────────────────────────
const Expense = require('../models/Expense');
const { sendSuccess, sendError } = require('../utils/sendResponse');

// ── @route  GET /api/expenses ────────────────
// ── @desc   Giderleri listele (filtre + sayfalama)
// ── @access Korumalı ─────────────────────────
const getExpenses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      startDate,
      endDate,
      sortBy = 'date',
      order = 'desc',
      minAmount,
      maxAmount,
      search,
    } = req.query;

    // Temel filtre: sadece kendi giderleri
    const filter = { user: req.user._id };

    // Kategori filtresi
    if (category) filter.category = category;

    // Tarih aralığı filtresi
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate + 'T23:59:59.999Z');
    }

    // Tutar aralığı filtresi
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = parseFloat(minAmount);
      if (maxAmount) filter.amount.$lte = parseFloat(maxAmount);
    }

    // Başlıkta arama
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    // Sıralama
    const sortOrder = order === 'asc' ? 1 : -1;
    const sort = { [sortBy]: sortOrder };

    // Sayfalama hesapla
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Expense.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    // Giderleri getir, kategori bilgisiyle birlikte
    const expenses = await Expense.find(filter)
      .populate('category', 'name icon color')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    return sendSuccess(res, 200, 'Giderler listelendi', expenses, {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages,
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  GET /api/expenses/:id ───────────
// ── @desc   Tek gider getir ──────────────────
// ── @access Korumalı ─────────────────────────
const getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id, // Sadece kendi giderini görebilir
    }).populate('category', 'name icon color');

    if (!expense) {
      return sendError(res, 404, 'Gider bulunamadı');
    }

    return sendSuccess(res, 200, 'Gider getirildi', expense);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  POST /api/expenses ───────────────
// ── @desc   Yeni gider ekle ──────────────────
// ── @access Korumalı ─────────────────────────
const createExpense = async (req, res) => {
  try {
    const { title, amount, currency, category, date, note, receipt, isRecurring } = req.body;

    const expense = await Expense.create({
      title,
      amount,
      currency,
      category,
      date,
      note,
      receipt,
      isRecurring,
      user: req.user._id,
    });

    // Kategori bilgisini de getir
    await expense.populate('category', 'name icon color');

    return sendSuccess(res, 201, 'Gider başarıyla eklendi', expense);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  PUT /api/expenses/:id ───────────
// ── @desc   Gider güncelle ───────────────────
// ── @access Korumalı ─────────────────────────
const updateExpense = async (req, res) => {
  try {
    const { title, amount, currency, category, date, note, receipt, isRecurring } = req.body;

    // Önce bu giderin bu kullanıcıya ait olduğunu doğrula
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });

    if (!expense) {
      return sendError(res, 404, 'Gider bulunamadı veya bu işlem için yetkiniz yok');
    }

    // Güncelle
    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      { title, amount, currency, category, date, note, receipt, isRecurring },
      { new: true, runValidators: true }
    ).populate('category', 'name icon color');

    return sendSuccess(res, 200, 'Gider güncellendi', updatedExpense);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  DELETE /api/expenses/:id ────────
// ── @desc   Gider sil ────────────────────────
// ── @access Korumalı ─────────────────────────
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return sendError(res, 404, 'Gider bulunamadı veya bu işlem için yetkiniz yok');
    }

    return sendSuccess(res, 200, 'Gider silindi');
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  DELETE /api/expenses ─────────────
// ── @desc   Tüm giderleri sil (dikkatli!) ────
// ── @access Korumalı ─────────────────────────
const deleteAllExpenses = async (req, res) => {
  try {
    const result = await Expense.deleteMany({ user: req.user._id });
    return sendSuccess(res, 200, `${result.deletedCount} gider silindi`);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

module.exports = {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  deleteAllExpenses,
};
