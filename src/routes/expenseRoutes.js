// ─────────────────────────────────────────────
// src/routes/expenseRoutes.js  —  /api/expenses/* Rotaları
// ─────────────────────────────────────────────
const express = require('express');
const router = express.Router();

const {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  deleteAllExpenses,
} = require('../controllers/expenseController');

const { protect } = require('../middleware/authMiddleware');
const { createExpenseRules } = require('../middleware/validateMiddleware');

// Tüm rotalar korumalıdır
router.use(protect);

router.route('/')
  .get(getExpenses)             // GET  /api/expenses
  .post(createExpenseRules, createExpense)  // POST /api/expenses
  .delete(deleteAllExpenses);   // DELETE /api/expenses (tümünü sil)

router.route('/:id')
  .get(getExpenseById)          // GET  /api/expenses/:id
  .put(updateExpense)           // PUT  /api/expenses/:id
  .delete(deleteExpense);       // DELETE /api/expenses/:id

module.exports = router;
