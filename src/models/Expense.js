// ─────────────────────────────────────────────
// src/models/Expense.js  —  Gider Modeli
// ─────────────────────────────────────────────
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Gider başlığı zorunludur'],
      trim: true,
      maxlength: [100, 'Başlık en fazla 100 karakter olabilir'],
    },
    amount: {
      type: Number,
      required: [true, 'Tutar zorunludur'],
      min: [0.01, 'Tutar 0\'dan büyük olmalıdır'],
    },
    currency: {
      type: String,
      default: 'TRY',
      enum: {
        values: ['TRY', 'USD', 'EUR', 'GBP'],
        message: '{VALUE} geçerli bir para birimi değil',
      },
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Kategori zorunludur'],
    },
    date: {
      type: Date,
      required: [true, 'Tarih zorunludur'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Not en fazla 500 karakter olabilir'],
    },
    receipt: {
      type: String, // Fiş/fatura görsel URL'si
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isRecurring: {
      type: Boolean,
      default: false, // Tekrarlayan gider mi?
    },
  },
  {
    timestamps: true,
  }
);

// ── Sorgularda performans için index ──────────
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
