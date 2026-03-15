// ─────────────────────────────────────────────
// src/utils/generateToken.js  —  JWT Token Üretici
// ─────────────────────────────────────────────
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

/**
 * Kullanıcı için JWT token üretir
 * @param {string} userId - MongoDB kullanıcı ID'si
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

module.exports = generateToken;
