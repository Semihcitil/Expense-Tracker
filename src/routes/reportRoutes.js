// ─────────────────────────────────────────────
// src/routes/reportRoutes.js  —  /api/reports/* Rotaları
// ─────────────────────────────────────────────
const express = require('express');
const router = express.Router();

const { getSummary, getMonthlyReport, getYearlyReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Tüm rotalar korumalıdır
router.use(protect);

router.get('/summary', getSummary);       // GET /api/reports/summary
router.get('/monthly', getMonthlyReport); // GET /api/reports/monthly?year=2024&month=3
router.get('/yearly', getYearlyReport);   // GET /api/reports/yearly?year=2024

module.exports = router;
