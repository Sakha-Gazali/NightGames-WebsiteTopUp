# Night Games - Platform Top-Up Game

Platform top-up game modern dengan sistem manajemen order yang lengkap, role-based access control (RBAC), dan integrasi payment gateway.

## 📋 Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Prerequisites](#prerequisites)
- [Instalasi & Setup](#instalasi--setup)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Konfigurasi](#konfigurasi)
- [Default Test Accounts](#default-test-accounts)
- [Struktur Project](#struktur-project)
- [Available Scripts](#available-scripts)

---

## 🚀 Fitur Utama

- ✅ **Multi-Game Support** - Support untuk berbagai game populer (Mobile Legends, Free Fire, PUBG, dll)
- ✅ **Role-Based Access Control** - Sistem admin dan user dengan permission berbeda
- ✅ **Order Management** - Sistem tracking dan monitoring orderan real-time
- ✅ **Payment Gateway** - Integrasi dengan Midtrans untuk berbagai metode pembayaran
- ✅ **Multi-Account Login** - Support login multiple account dalam browser yang sama
- ✅ **Responsive Design** - Tampilan modern dan responsive untuk semua device
- ✅ **Admin Dashboard** - Dashboard lengkap untuk monitoring dan manajemen

---

## 🛠️ Teknologi yang Digunakan

### Frontend
- **React** 19.2.0 dengan TypeScript
- **Vite** - Fast build tool dan dev server
- **React Router DOM** - Client-side routing

### Backend
- **Node.js** dengan Express.js
- **PostgreSQL** - Relational database
- **bcrypt** - Password hashing
- **JWT** - Authentication tokens

### Development Tools
- **ESLint** - Code linting
- **TypeScript** - Type safety
- **Concurrently** - Run multiple commands simultaneously

---

## ⚙️ Prerequisites

Sebelum menjalankan aplikasi, pastikan Anda sudah menginstall:

### 1. Node.js
- **Versi**: 16.x atau lebih baru (disarankan 18.x atau 20.x)
- **Download**: [nodejs.org](https://nodejs.org/)
- **Cek versi**:
  ```bash
  node --version
  npm --version
  ```

### 2. PostgreSQL
- **Versi**: 12.x atau lebih baru
- **Download**: 
  - Windows: [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
  - Mac: `brew install postgresql`
  - Linux: `sudo apt-get install postgresql`
- **Cek versi**:
  ```bash
  psql --version
  ```

### 3. Git (Optional)
- **Download**: [git-scm.com](https://git-scm.com/)

---

## 📦 Instalasi & Setup

### Step 1: Install Dependencies

```bash
# Install semua dependencies
npm install
```

### Step 2: Setup Database

#### A. Buat Database PostgreSQL

```bash
# Login ke PostgreSQL sebagai postgres user
psql -U postgres

# Buat database baru
CREATE DATABASE nightgames_db;

# Keluar dari psql
\q
```

#### B. Jalankan Schema Migration

```bash
# Jalankan init.sql untuk membuat tables
psql -U postgres -d nightgames_db -f database/init.sql

# Jalankan seed.sql untuk insert sample data
psql -U postgres -d nightgames_db -f database/seed.sql
```

#### C. Verifikasi Database

```bash
# Login ke database
psql -U postgres -d nightgames_db

# List semua tables
\dt

# Check users
SELECT * FROM v_users_with_roles;

# Check games
SELECT name, category FROM games;

# Keluar
\q
```

### Step 3: Konfigurasi Environment Variables

#### A. Copy file .env.example

```bash
# Copy .env.example menjadi .env
cp .env.example .env
```

#### B. Edit file .env

Buka file `.env` dan sesuaikan konfigurasi berikut:

```env
# ============================================
# DATABASE CONFIGURATION
# ============================================
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/nightgames_db"

# Atau gunakan individual parameters
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nightgames_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# ============================================
# SECURITY & AUTHENTICATION
# ============================================
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRATION=24h
BCRYPT_ROUNDS=10

# ============================================
# APPLICATION SETTINGS
# ============================================
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173
API_BASE_URL=http://localhost:3001/api

# ============================================
# PAYMENT GATEWAY (Midtrans)
# ============================================
MIDTRANS_SERVER_KEY=your-midtrans-server-key
MIDTRANS_CLIENT_KEY=your-midtrans-client-key
MIDTRANS_IS_PRODUCTION=false
```

> ⚠️ **PENTING**: 
> - Ganti `your_password` dengan password PostgreSQL Anda
> - Ganti `JWT_SECRET` dengan random string yang kuat untuk production
> - Update Midtrans keys jika ingin menggunakan payment gateway

---

## 🚀 Menjalankan Aplikasi

### Cara 1: Run Frontend & Backend Sekaligus (Recommended)

```bash
npm run dev:all
```

Perintah ini akan menjalankan:
- **Frontend (Vite)** di `http://localhost:5173`
- **Backend (Express)** di `http://localhost:3001`

### Cara 2: Run Frontend & Backend Terpisah

#### Terminal 1 - Frontend
```bash
npm run dev
```

#### Terminal 2 - Backend
```bash
npm run server
```

### Cara 3: Production Build

```bash
# Build untuk production
npm run build

# Preview production build
npm run preview
```

---

## 🌐 Akses Aplikasi

Setelah menjalankan aplikasi:

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:3001](http://localhost:3001)
- **API Base URL**: [http://localhost:3001/api](http://localhost:3001/api)

---

## 👥 Default Test Accounts

Gunakan akun berikut untuk testing:

| Email | Username | Password | Role | Akses |
|-------|----------|----------|------|-------|
| admin@nightgames.com | admin | Password123! | Admin | Full access ke admin dashboard |
| user1@example.com | gamer123 | Password123! | User | Customer access |
| user2@example.com | player456 | Password123! | User | Customer access |

> ⚠️ **WARNING**: Jangan gunakan password ini untuk production! Ganti segera setelah deployment.

---

## 📁 Struktur Project

```
topup/
├── database/               # Database schema dan seed data
│   ├── init.sql           # Database initialization script
│   ├── seed.sql           # Sample data
│   └── README.md          # Database documentation
├── src/                   # Source code frontend
│   ├── components/        # React components
│   ├── contexts/          # React contexts (AuthContext)
│   ├── pages/            # Page components
│   └── App.tsx           # Main app component
├── public/               # Static assets
├── server.js             # Express backend server
├── db.js                 # Database connection utilities
├── .env.example          # Environment variables template
├── package.json          # Dependencies dan scripts
├── vite.config.ts        # Vite configuration
└── tsconfig.json         # TypeScript configuration
```

---

## 📜 Available Scripts

| Script | Command | Deskripsi |
|--------|---------|-----------|
| `dev` | `npm run dev` | Menjalankan frontend Vite dev server |
| `server` | `npm run server` | Menjalankan backend Express server |
| `dev:all` | `npm run dev:all` | Menjalankan frontend & backend sekaligus |
| `build` | `npm run build` | Build production bundle |
| `lint` | `npm run lint` | Run ESLint untuk check code quality |
| `preview` | `npm run preview` | Preview production build |

---

## 🔧 Konfigurasi Tambahan

### Port Configuration

Jika port default (5173 untuk frontend, 3001 untuk backend) sudah digunakan:

#### Frontend (Vite)
Edit `vite.config.ts`:
```typescript
export default defineConfig({
  server: {
    port: 5174 // ganti port
  }
})
```

#### Backend (Express)
Edit `.env`:
```env
PORT=3002
```

### Database Connection

Jika menggunakan PostgreSQL yang tidak standard:

```env
# Remote database
DATABASE_URL="postgresql://user:pass@remote-host:5432/dbname"

# SSL connection
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
```

### CORS Configuration

Jika frontend berjalan di port berbeda, update `.env`:

```env
FRONTEND_URL=http://localhost:5174
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

---

## 🐛 Troubleshooting

### 1. Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solusi**:
- Pastikan PostgreSQL service berjalan
- Check port di `.env` sudah benar
- Cek username dan password

**Windows**:
```bash
# Check PostgreSQL service status
Get-Service postgresql*

# Start service
Start-Service postgresql-x64-14
```

**Mac/Linux**:
```bash
# Start PostgreSQL
brew services start postgresql
# atau
sudo service postgresql start
```

### 2. Port Already in Use

```
Error: listen EADDRINUSE :::5173
```

**Solusi**:
- Ganti port di `vite.config.ts` atau `.env`
- Atau kill process yang menggunakan port:

**Windows**:
```bash
# Find process
netstat -ano | findstr :5173

# Kill process
taskkill /PID <PID> /F
```

**Mac/Linux**:
```bash
# Find and kill process
lsof -ti:5173 | xargs kill -9
```

### 3. Module Not Found

```
Error: Cannot find module 'xxxx'
```

**Solusi**:
```bash
# Hapus node_modules dan install ulang
rm -rf node_modules package-lock.json
npm install
```

### 4. Database Tables Not Found

```
Error: relation "users" does not exist
```

**Solusi**:
```bash
# Run database migration files
psql -U postgres -d nightgames_db -f database/init.sql
psql -U postgres -d nightgames_db -f database/seed.sql
```

---

## 📚 Dokumentasi Lanjutan

Untuk informasi lebih detail tentang:

- **Database Schema**: Lihat `database/README.md`
- **API Endpoints**: Lihat `database/README.md` bagian API Integration Guide
- **Environment Variables**: Lihat `.env.example` untuk daftar lengkap

---

## 🔐 Security Notes

### Development vs Production

⚠️ **PENTING untuk Production**:

1. **Ganti semua secrets**:
   - JWT_SECRET
   - Default passwords
   - Database credentials

2. **Enable HTTPS**:
   - Gunakan SSL/TLS untuk production
   - Update CORS settings

3. **Environment**:
   ```env
   NODE_ENV=production
   MIDTRANS_IS_PRODUCTION=true
   ```

4. **Database**:
   - Gunakan database terpisah untuk production
   - Enable SSL connection
   - Regular backups

---

## 🤝 Support

Jika mengalami masalah saat instalasi atau menjalankan aplikasi:

1. Check semua prerequisites sudah terinstall
2. Pastikan database sudah di-setup dengan benar
3. Verifikasi file `.env` sudah dikonfigurasi
4. Check logs di terminal untuk error messages

---

## 📝 Notes

- Aplikasi ini dibuat menggunakan **Vite + React + TypeScript**
- Backend menggunakan **Node.js + Express + PostgreSQL**
- Support **multi-account login** menggunakan sessionStorage
- Integrasi dengan **Midtrans** payment gateway
- Sistem **RBAC** untuk admin dan user management

---

**Created for Night Games Platform** | Last Updated: 2026-01-18
