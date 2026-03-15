# 💸 Gider Takip API

Kişisel giderlerinizi kaydetmek, kategorize etmek ve raporlamak için tam özellikli **REST API**.

**Teknolojiler:** Node.js · Express · MongoDB · Mongoose · JWT · bcrypt

---

## 📁 Klasör Yapısı

```
expense-tracker-api/
├── src/
│   ├── config/
│   │   ├── db.js               ← MongoDB bağlantısı
│   │   └── env.js              ← Ortam değişkenleri doğrulama
│   ├── controllers/
│   │   ├── authController.js   ← Kayıt / Giriş / Profil
│   │   ├── expenseController.js← Gider CRUD
│   │   ├── categoryController.js← Kategori yönetimi
│   │   └── reportController.js ← Rapor & analiz
│   ├── middleware/
│   │   ├── authMiddleware.js   ← JWT doğrulama
│   │   ├── errorMiddleware.js  ← Merkezi hata yönetimi
│   │   └── validateMiddleware.js← İstek doğrulama kuralları
│   ├── models/
│   │   ├── User.js             ← Kullanıcı Mongoose şeması
│   │   ├── Expense.js          ← Gider Mongoose şeması
│   │   └── Category.js         ← Kategori Mongoose şeması
│   ├── routes/
│   │   ├── authRoutes.js       ← /api/auth/*
│   │   ├── expenseRoutes.js    ← /api/expenses/*
│   │   ├── categoryRoutes.js   ← /api/categories/*
│   │   └── reportRoutes.js     ← /api/reports/*
│   ├── utils/
│   │   ├── generateToken.js    ← JWT token üretici
│   │   └── sendResponse.js     ← Standart yanıt yardımcısı
│   ├── app.js                  ← Express kurulumu
│   └── server.js               ← Giriş noktası
├── .env                        ← Ortam değişkenleri (GİZLİ!)
├── .env.example                ← .env şablonu
├── package.json
└── README.md
```

---

## 🚀 Kurulum ve Çalıştırma

### 1. Gereksinimler

- [Node.js](https://nodejs.org) v18 veya üzeri
- [MongoDB](https://www.mongodb.com) — iki seçenek var:
  - **Yerel:** MongoDB Community Server kurulumu
  - **Bulut (Ücretsiz):** [MongoDB Atlas](https://cloud.mongodb.com)

### 2. Projeyi İndirin

```bash
# Klasörü bilgisayarınıza kopyalayın
cd expense-tracker-api

# Bağımlılıkları kurun
npm install
```

### 3. .env Dosyası Oluşturun

```bash
# .env.example dosyasını kopyalayın
cp .env.example .env
```

`.env` dosyasını açıp düzenleyin:

```env
PORT=5000

# Yerel MongoDB için:
MONGO_URI=mongodb://localhost:27017/expense_tracker

# VEYA MongoDB Atlas için (cloud):
# MONGO_URI=mongodb+srv://kullanici:sifre@cluster.mongodb.net/expense_tracker

JWT_SECRET=buraya_cok_gizli_uzun_bir_anahtar_yaz_ABC123!
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. Sunucuyu Başlatın

```bash
# Geliştirme modu (otomatik yeniden başlatma)
npm run dev

# Üretim modu
npm start
```

Başarılı çıktı:
```
─────────────────────────────────────
🚀 Sunucu çalışıyor: http://localhost:5000
📦 Ortam: development
🩺 Sağlık: http://localhost:5000/api/health
─────────────────────────────────────
✅ MongoDB Bağlandı: localhost
```

---

## 🌐 API Endpoint Listesi

### Auth — `/api/auth`
| Method | URL | Açıklama | Auth |
|--------|-----|----------|------|
| POST | `/api/auth/register` | Yeni kullanıcı kaydı | ✗ |
| POST | `/api/auth/login` | Giriş yap, token al | ✗ |
| GET  | `/api/auth/me` | Kendi profilini getir | ✓ |
| PUT  | `/api/auth/me` | Profil güncelle | ✓ |
| PUT  | `/api/auth/password` | Şifre değiştir | ✓ |

### Giderler — `/api/expenses`
| Method | URL | Açıklama | Auth |
|--------|-----|----------|------|
| GET    | `/api/expenses` | Giderleri listele (filtreli) | ✓ |
| POST   | `/api/expenses` | Yeni gider ekle | ✓ |
| GET    | `/api/expenses/:id` | Tek gider getir | ✓ |
| PUT    | `/api/expenses/:id` | Gider güncelle | ✓ |
| DELETE | `/api/expenses/:id` | Gider sil | ✓ |
| DELETE | `/api/expenses` | Tüm giderleri sil | ✓ |

### Kategoriler — `/api/categories`
| Method | URL | Açıklama | Auth |
|--------|-----|----------|------|
| GET    | `/api/categories` | Kategorileri listele | ✓ |
| POST   | `/api/categories` | Yeni kategori | ✓ |
| GET    | `/api/categories/:id` | Tek kategori | ✓ |
| PUT    | `/api/categories/:id` | Kategori güncelle | ✓ |
| DELETE | `/api/categories/:id` | Kategori sil | ✓ |

### Raporlar — `/api/reports`
| Method | URL | Açıklama | Auth |
|--------|-----|----------|------|
| GET | `/api/reports/summary` | Genel özet | ✓ |
| GET | `/api/reports/monthly?year=2024&month=3` | Aylık rapor | ✓ |
| GET | `/api/reports/yearly?year=2024` | Yıllık rapor | ✓ |

---

## 🧪 API Test Etme (Postman veya curl)

### 1. Kayıt Ol
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Kullanıcı","email":"test@test.com","password":"123456"}'
```

### 2. Giriş Yap → Token Al
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

### 3. Gider Ekle (token ile)
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer BURAYA_TOKEN_YAPISTIR" \
  -d '{"title":"Market","amount":150,"category":"KATEGORI_ID","date":"2024-03-10"}'
```

---

## 🔒 Güvenlik Notları

- `.env` dosyasını **asla** Git'e yüklemeyin (`.gitignore`'a ekleyin)
- `JWT_SECRET` değerini uzun ve tahmin edilemez yapın
- Üretimde `NODE_ENV=production` olarak ayarlayın
- MongoDB Atlas kullanıyorsanız IP whitelist ayarlarını yapın
