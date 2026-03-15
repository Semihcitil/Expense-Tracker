// ─────────────────────────────────────────────
// src/routes/authRoutes.js  —  /api/auth/* Rotaları
// ─────────────────────────────────────────────
const express = require('express');
const router = express.Router();

const { register, login, getMe, updateMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { registerRules, loginRules } = require('../middleware/validateMiddleware');

// Herkese açık rotalar
router.post('/register', registerRules, register);
router.post('/login', loginRules, login);

// Korumalı rotalar (JWT gerekli)
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.put('/password', protect, changePassword);

module.exports = router;
