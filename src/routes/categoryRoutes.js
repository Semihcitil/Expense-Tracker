// ─────────────────────────────────────────────
// src/routes/categoryRoutes.js  —  /api/categories/* Rotaları
// ─────────────────────────────────────────────
const express = require('express');
const router = express.Router();

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const { protect } = require('../middleware/authMiddleware');
const { createCategoryRules } = require('../middleware/validateMiddleware');

// Tüm rotalar korumalıdır
router.use(protect);

router.route('/')
  .get(getCategories)                          // GET  /api/categories
  .post(createCategoryRules, createCategory);  // POST /api/categories

router.route('/:id')
  .get(getCategoryById)    // GET    /api/categories/:id
  .put(updateCategory)     // PUT    /api/categories/:id
  .delete(deleteCategory); // DELETE /api/categories/:id

module.exports = router;
