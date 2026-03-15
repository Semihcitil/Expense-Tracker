// ─────────────────────────────────────────────
// src/controllers/reportController.js  —  Rapor & Analiz
// ─────────────────────────────────────────────
const Expense = require('../models/Expense');
const { sendSuccess, sendError } = require('../utils/sendResponse');

// ── @route  GET /api/reports/summary ────────
// ── @desc   Genel istatistik özeti ───────────
// ── @access Korumalı ─────────────────────────
const getSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Bu ayın başlangıç ve bitişi
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Geçen ayın başlangıç ve bitişi
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Paralel sorgular
    const [
      allTimeResult,
      thisMonthResult,
      lastMonthResult,
      totalExpenseCount,
    ] = await Promise.all([
      Expense.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: thisMonthStart, $lte: thisMonthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.countDocuments({ user: userId }),
    ]);

    const totalAllTime = allTimeResult[0]?.total || 0;
    const thisMonth = thisMonthResult[0]?.total || 0;
    const thisMonthCount = thisMonthResult[0]?.count || 0;
    const lastMonth = lastMonthResult[0]?.total || 0;

    // Değişim yüzdesi
    const changePercent = lastMonth > 0
      ? (((thisMonth - lastMonth) / lastMonth) * 100).toFixed(1)
      : null;

    // Bu ayın en yüksek harcama kategorisi
    const topCategoryResult = await Expense.aggregate([
      { $match: { user: userId, date: { $gte: thisMonthStart, $lte: thisMonthEnd } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 1 },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    ]);

    const topCategory = topCategoryResult[0]?.category?.name || null;

    return sendSuccess(res, 200, 'Özet getirildi', {
      totalAllTime,
      thisMonth,
      lastMonth,
      changePercent: changePercent ? parseFloat(changePercent) : null,
      thisMonthCount,
      totalExpenseCount,
      topCategory,
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  GET /api/reports/monthly ────────
// ── @desc   Aylık detaylı rapor ──────────────
// ── @access Korumalı ─────────────────────────
const getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.query;

    if (!year || !month) {
      return sendError(res, 400, 'year ve month parametreleri zorunludur');
    }

    const y = parseInt(year);
    const m = parseInt(month) - 1; // JS'de aylar 0'dan başlar

    const startDate = new Date(y, m, 1);
    const endDate = new Date(y, m + 1, 0, 23, 59, 59);

    const userId = req.user._id;

    // Aylık toplam ve kategori bazlı dağılım
    const [summary, byCategory, dailyBreakdown] = await Promise.all([
      // Toplam harcama
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),

      // Kategori bazlı harcamalar
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoryInfo' } },
        { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            category: { $ifNull: ['$categoryInfo.name', 'Kategorisiz'] },
            icon: { $ifNull: ['$categoryInfo.icon', '📦'] },
            color: { $ifNull: ['$categoryInfo.color', '#6c63ff'] },
            total: 1,
            count: 1,
          },
        },
      ]),

      // Günlük harcama dağılımı
      Expense.aggregate([
        { $match: { user: userId, date: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { $dayOfMonth: '$date' },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, day: '$_id', total: 1, count: 1 } },
      ]),
    ]);

    const totalSpent = summary[0]?.total || 0;
    const expenseCount = summary[0]?.count || 0;

    // Yüzde hesapla
    const byCategoryWithPercent = byCategory.map((cat) => ({
      ...cat,
      percentage: totalSpent > 0 ? parseFloat(((cat.total / totalSpent) * 100).toFixed(1)) : 0,
    }));

    return sendSuccess(res, 200, 'Aylık rapor getirildi', {
      year: y,
      month: parseInt(month),
      totalSpent,
      expenseCount,
      byCategory: byCategoryWithPercent,
      dailyBreakdown,
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ── @route  GET /api/reports/yearly ─────────
// ── @desc   Yıllık rapor (12 aylık grafik verisi)
// ── @access Korumalı ─────────────────────────
const getYearlyReport = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const monthly = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { $month: '$date' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 12 ay için veri oluştur (veri olmayan aylar 0 olarak gösterilsin)
    const aylar = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const result = aylar.map((label, index) => {
      const found = monthly.find((m) => m._id === index + 1);
      return { month: index + 1, label, total: found?.total || 0, count: found?.count || 0 };
    });

    const yearTotal = result.reduce((sum, m) => sum + m.total, 0);
    const avgMonthly = yearTotal / 12;

    return sendSuccess(res, 200, 'Yıllık rapor getirildi', { year, yearTotal, avgMonthly, months: result });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

module.exports = { getSummary, getMonthlyReport, getYearlyReport };
