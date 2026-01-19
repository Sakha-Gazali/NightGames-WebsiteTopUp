# Night Games - PostgreSQL Database Documentation

Complete database schema untuk platform top-up game dengan role-based access control (RBAC) dan sistem manajemen orderan.

## 📋 Table of Contents

- [Database Setup](#database-setup)
- [Schema Overview](#schema-overview)
- [Table Descriptions](#table-descriptions)
- [Common Queries](#common-queries)
- [API Integration Guide](#api-integration-guide)

---

## 🚀 Database Setup

### Prerequisites

1. **Install PostgreSQL** (version 12 or higher)
   - Windows: Download dari [postgresql.org](https://www.postgresql.org/download/windows/)
   - Mac: `brew install postgresql`
   - Linux: `sudo apt-get install postgresql`

2. **Verify Installation**
   ```bash
   psql --version
   ```

### Step-by-Step Installation

#### 1. Create Database

```bash
# Login ke PostgreSQL sebagai postgres user
psql -U postgres

# Buat database baru
CREATE DATABASE nightgames_db;

# Keluar dari psql
\q
```

#### 2. Run Schema Migration

```bash
# Jalankan init.sql untuk create tables
psql -U postgres -d nightgames_db -f database/init.sql
```

#### 3. Load Sample Data

```bash
# Jalankan seed.sql untuk insert sample data
psql -U postgres -d nightgames_db -f database/seed.sql
```

#### 4. Verify Installation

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

---

## 📊 Schema Overview

Database ini menggunakan **8 main tables** dengan relational design yang proper:

```mermaid
erDiagram
    ROLES ||--o{ USERS : has
    USERS ||--o{ ORDERS : places
    USERS ||--o{ SESSIONS : has
    GAMES ||--o{ TOPUP_ITEMS : contains
    GAMES ||--o{ ORDERS : "ordered for"
    ORDERS ||--o{ ORDER_ITEMS : contains
    TOPUP_ITEMS ||--o{ ORDER_ITEMS : includes
    
    ROLES {
        serial id PK
        varchar role_name UK
        text description
        timestamp created_at
    }
    
    USERS {
        uuid id PK
        varchar email UK
        varchar username UK
        varchar password_hash
        varchar full_name
        varchar phone_number
        int role_id FK
        boolean is_active
        timestamp created_at
    }
    
    GAMES {
        uuid id PK
        varchar name
        text image_url
        varchar publisher
        varchar login_type
        varchar category
        boolean is_active
    }
    
    TOPUP_ITEMS {
        uuid id PK
        uuid game_id FK
        varchar name
        varchar nominal
        decimal price
        decimal discount_price
        boolean is_active
    }
    
    ORDERS {
        uuid id PK
        varchar order_number UK
        uuid user_id FK
        uuid game_id FK
        varchar customer_game_id
        decimal final_amount
        varchar status
        varchar payment_status
        timestamp created_at
    }
    
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid topup_item_id FK
        varchar item_name
        int quantity
        decimal subtotal
    }
    
    SESSIONS {
        uuid id PK
        uuid user_id FK
        varchar token UK
        timestamp expires_at
    }
```

---

## 📁 Table Descriptions

### 1. **roles**
Menyimpan role untuk RBAC system.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| role_name | VARCHAR(50) | 'admin' atau 'user' |
| description | TEXT | Deskripsi role |

**Default Roles:**
- `admin` - Full access ke platform
- `user` - Regular user access

---

### 2. **users**
Menyimpan data user dengan authentication info.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| email | VARCHAR(255) | Email (unique) |
| username | VARCHAR(100) | Username (unique) |
| password_hash | VARCHAR(255) | Bcrypt hashed password |
| full_name | VARCHAR(255) | Nama lengkap |
| phone_number | VARCHAR(20) | Nomor telepon |
| role_id | INTEGER | Foreign key ke roles |
| is_active | BOOLEAN | Status akun |
| email_verified | BOOLEAN | Email verification status |
| last_login | TIMESTAMP | Last login time |
| deleted_at | TIMESTAMP | Soft delete (NULL = active) |

**Indexes:**
- `idx_users_email` - Fast email lookup
- `idx_users_username` - Fast username lookup
- `idx_users_role_id` - Filter by role

---

### 3. **games**
Catalog produk/game yang tersedia.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | VARCHAR(255) | Nama game |
| image_url | TEXT | URL gambar |
| publisher | VARCHAR(255) | Publisher game |
| login_type | VARCHAR(20) | 'UID' atau 'Login' |
| category | VARCHAR(100) | Category game |
| description | TEXT | Deskripsi game |
| is_active | BOOLEAN | Status active |

**Categories:**
- Top Up 1
- Via Login
- Top Up 2
- Pulsa, PLN & E-money
- Voucher & Entertainment

---

### 4. **topup_items**
Price options untuk setiap game.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| game_id | UUID | Foreign key ke games |
| name | VARCHAR(255) | Nama item |
| nominal | VARCHAR(100) | Nominal (e.g., "100 Diamonds") |
| price | DECIMAL(10,2) | Harga normal |
| discount_price | DECIMAL(10,2) | Harga diskon (optional) |
| is_active | BOOLEAN | Status active |
| sort_order | INTEGER | Urutan display |

---

### 5. **orders**
Transaksi/orderan user.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| order_number | VARCHAR(50) | Order number (unique) |
| user_id | UUID | Foreign key ke users |
| game_id | UUID | Foreign key ke games |
| customer_email | VARCHAR(255) | Email customer |
| customer_phone | VARCHAR(20) | Phone customer |
| customer_game_id | VARCHAR(255) | UID atau username game |
| total_amount | DECIMAL(10,2) | Total sebelum diskon |
| discount_amount | DECIMAL(10,2) | Total diskon |
| final_amount | DECIMAL(10,2) | Total akhir |
| status | VARCHAR(50) | Order status |
| payment_method | VARCHAR(50) | Metode pembayaran |
| payment_status | VARCHAR(50) | Status pembayaran |
| notes | TEXT | Catatan customer |
| admin_notes | TEXT | Catatan admin |

**Order Status:**
- `pending` - Waiting for payment
- `processing` - Payment received, processing order
- `completed` - Order completed
- `failed` - Order failed
- `cancelled` - Order cancelled
- `refunded` - Order refunded

**Payment Status:**
- `unpaid` - Belum dibayar
- `paid` - Sudah dibayar
- `refunded` - Sudah direfund

---

### 6. **order_items**
Detail item untuk setiap order.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| order_id | UUID | Foreign key ke orders |
| topup_item_id | UUID | Foreign key ke topup_items |
| game_id | UUID | Foreign key ke games |
| item_name | VARCHAR(255) | Snapshot nama item |
| item_nominal | VARCHAR(100) | Snapshot nominal |
| quantity | INTEGER | Jumlah |
| unit_price | DECIMAL(10,2) | Harga per unit |
| subtotal | DECIMAL(10,2) | Total harga item |

> **Note:** Table ini menyimpan snapshot dari item pada saat pembelian untuk historical accuracy.

---

### 7. **sessions** (Optional)
Session management untuk user authentication.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key ke users |
| token | VARCHAR(500) | Session token |
| ip_address | VARCHAR(45) | IP address |
| user_agent | TEXT | Browser user agent |
| expires_at | TIMESTAMP | Expiration time |

---

## 🔍 Common Queries

### Authentication Queries

#### Login User
```sql
-- Verify login credentials
SELECT u.id, u.email, u.username, u.full_name, r.role_name
FROM users u
JOIN roles r ON u.role_id = r.id
WHERE u.email = 'user@example.com' 
  AND u.is_active = TRUE 
  AND u.deleted_at IS NULL;
-- Compare password_hash using bcrypt in application code
```

#### Check User Role
```sql
-- Get user role and permissions
SELECT * FROM v_users_with_roles 
WHERE email = 'admin@nightgames.com';
```

---

### Admin Dashboard Queries

#### Get Recent Orders
```sql
-- Get 10 most recent orders with details
SELECT * FROM v_order_details 
ORDER BY order_date DESC 
LIMIT 10;
```

#### Order Statistics
```sql
-- Get order counts and revenue by status
SELECT 
    status,
    COUNT(*) as total_orders,
    SUM(final_amount) as total_revenue,
    ROUND(AVG(final_amount), 2) as avg_order_value
FROM orders
GROUP BY status
ORDER BY total_orders DESC;
```

#### Top Selling Games
```sql
-- Get best-selling games
SELECT 
    g.name,
    g.category,
    COUNT(o.id) as total_orders,
    SUM(o.final_amount) as total_revenue
FROM games g
LEFT JOIN orders o ON g.id = o.game_id
WHERE o.status = 'completed'
GROUP BY g.id, g.name, g.category
ORDER BY total_revenue DESC
LIMIT 10;
```

#### Daily Revenue Report
```sql
-- Get daily revenue for last 30 days
SELECT 
    DATE(created_at) as order_date,
    COUNT(*) as total_orders,
    SUM(final_amount) as daily_revenue,
    COUNT(DISTINCT user_id) as unique_customers
FROM orders
WHERE created_at >= NOW() - INTERVAL '30 days'
  AND payment_status = 'paid'
GROUP BY DATE(created_at)
ORDER BY order_date DESC;
```

---

### User Queries

#### Get User Order History
```sql
-- Get all orders for a specific user
SELECT 
    o.order_number,
    o.created_at,
    g.name as game_name,
    o.final_amount,
    o.status,
    o.payment_status
FROM orders o
JOIN games g ON o.game_id = g.id
WHERE o.user_id = 'user-uuid-here'
ORDER BY o.created_at DESC;
```

#### Get Order Details
```sql
-- Get complete order with items
SELECT 
    o.order_number,
    o.created_at,
    o.status,
    o.payment_status,
    o.final_amount,
    oi.item_name,
    oi.item_nominal,
    oi.quantity,
    oi.subtotal
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE o.order_number = 'ORD-20260104-001';
```

---

### Product Catalog Queries

#### Get All Games by Category
```sql
-- Get games grouped by category
SELECT 
    category,
    name,
    publisher,
    login_type
FROM games
WHERE is_active = TRUE
ORDER BY category, name;
```

#### Get Game with Top-Up Options
```sql
-- Get game details with available top-up items
SELECT 
    g.name as game_name,
    g.publisher,
    ti.name as item_name,
    ti.nominal,
    COALESCE(ti.discount_price, ti.price) as final_price,
    ti.price as original_price,
    CASE 
        WHEN ti.discount_price IS NOT NULL 
        THEN ROUND((1 - ti.discount_price/ti.price) * 100, 0)
        ELSE 0
    END as discount_percentage
FROM games g
JOIN topup_items ti ON g.id = ti.game_id
WHERE g.name = 'Mobile Legends'
  AND g.is_active = TRUE
  AND ti.is_active = TRUE
ORDER BY ti.sort_order;
```

---

## 🔗 API Integration Guide

### Backend Setup Requirements

Untuk menghubungkan database dengan React app, Anda perlu:

1. **Backend Framework** (pilih salah satu):
   - Node.js + Express
   - NestJS
   - Fastify
   - Next.js API Routes

2. **Database ORM/Client** (pilih salah satu):
   - Prisma (recommended)
   - TypeORM
   - Sequelize
   - node-postgres (pg)

3. **Authentication Library**:
   - bcrypt (password hashing)
   - jsonwebtoken (JWT tokens)
   - passport.js (authentication middleware)

### Environment Variables

Create `.env` file:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/nightgames_db"

# or individual connection params
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nightgames_db
DB_USER=postgres
DB_PASSWORD=your_password

# Security
JWT_SECRET=your-super-secret-jwt-key
BCRYPT_ROUNDS=10

# App
NODE_ENV=development
PORT=3001
```

### Example API Endpoints Structure

```
Authentication:
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login user
POST   /api/auth/logout            - Logout user
GET    /api/auth/me                - Get current user

Users:
GET    /api/users                  - Get all users (admin only)
GET    /api/users/:id              - Get user by ID
PUT    /api/users/:id              - Update user
DELETE /api/users/:id              - Delete user (soft delete)

Games:
GET    /api/games                  - Get all games
GET    /api/games/:id              - Get game details
GET    /api/games/:id/items        - Get top-up items for game
POST   /api/games                  - Create game (admin only)
PUT    /api/games/:id              - Update game (admin only)
DELETE /api/games/:id              - Delete game (admin only)

Orders:
GET    /api/orders                 - Get user's orders
GET    /api/orders/:id             - Get order details
POST   /api/orders                 - Create new order
PUT    /api/orders/:id/status      - Update order status (admin only)

Admin:
GET    /api/admin/dashboard        - Get dashboard statistics
GET    /api/admin/orders           - Get all orders
GET    /api/admin/reports/revenue  - Get revenue reports
```

---

## 🔐 Security Best Practices

### 1. Password Security
```javascript
// Backend example dengan bcrypt
const bcrypt = require('bcrypt');

// Hash password saat register
const hashedPassword = await bcrypt.hash(password, 10);

// Verify password saat login
const isValid = await bcrypt.compare(password, user.password_hash);
```

### 2. SQL Injection Prevention
```javascript
// ✅ GOOD - Parameterized query
const user = await db.query(
  'SELECT * FROM users WHERE email = $1', 
  [email]
);

// ❌ BAD - String concatenation
const user = await db.query(
  `SELECT * FROM users WHERE email = '${email}'`
);
```

### 3. Role-Based Access Control
```javascript
// Middleware example
function requireAdmin(req, res, next) {
  if (req.user.role_name !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

// Usage
app.delete('/api/games/:id', requireAdmin, deleteGame);
```

---

## 📝 Default Test Accounts

| Email | Username | Password | Role |
|-------|----------|----------|------|
| admin@nightgames.com | admin | Password123! | admin |
| user1@example.com | gamer123 | Password123! | user |
| user2@example.com | player456 | Password123! | user |

> ⚠️ **WARNING:** Change these passwords immediately in production!

---

## 🛠️ Maintenance

### Backup Database
```bash
# Backup entire database
pg_dump -U postgres nightgames_db > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U postgres nightgames_db < backup_20260104.sql
```

### Reset Database
```bash
# Drop and recreate
psql -U postgres -c "DROP DATABASE nightgames_db;"
psql -U postgres -c "CREATE DATABASE nightgames_db;"
psql -U postgres -d nightgames_db -f database/init.sql
psql -U postgres -d nightgames_db -f database/seed.sql
```

---

## 📞 Support

Jika ada masalah dengan database setup atau query, silakan check:
1. PostgreSQL logs
2. Connection string
3. User permissions
4. Firewall settings

---

**Created for Night Games Platform** | Last Updated: 2026-01-04
