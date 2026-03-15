// ─────────────────────────────────────────────
// src/models/Category.js  —  Kategori Modeli
// ─────────────────────────────────────────────
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Kategori adı zorunludur'],
      trim: true,
      maxlength: [40, 'Kategori adı en fazla 40 karakter olabilir'],
    },
    icon: {
      type: String,
      default: '📦',
      maxlength: [10, 'İkon çok uzun'],
    },
    color: {
      type: String,
      default: '#6c63ff',
      match: [/^#([0-9A-F]{3}){1,2}$/i, 'Geçerli bir hex renk kodu girin'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDefault: {
      type: Boolean,
      default: false, // Varsayılan sistem kategorileri için
    },
  },
  {
    timestamps: true,
  }
);

// ── Aynı kullanıcıda aynı isimde kategori olmasın ──
categorySchema.index({ name: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);
