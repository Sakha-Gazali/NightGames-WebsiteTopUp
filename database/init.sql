-- ============================================
-- PostgreSQL Database Schema for Night Games
-- Top-Up Platform with Role-Based Access Control
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ROLES TABLE
-- ============================================
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- bcrypt hash
    full_name VARCHAR(255),
    phone_number VARCHAR(20),
    role_id INTEGER NOT NULL REFERENCES roles(id),
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP -- Soft delete
);

-- ============================================
-- GAMES TABLE (Product Catalog)
-- ============================================
CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    image_url TEXT,
    publisher VARCHAR(255),
    login_type VARCHAR(20) CHECK (login_type IN ('UID', 'Login')),
    category VARCHAR(100) CHECK (category IN ('Top Up 1', 'Via Login', 'Top Up 2', 'Pulsa, PLN & E-money', 'Voucher & Entertainment')),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TOPUP ITEMS TABLE (Price Options)
-- ============================================
CREATE TABLE topup_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    nominal VARCHAR(100) NOT NULL, -- e.g., "100 Diamonds", "50k Coins"
    price DECIMAL(10, 2) NOT NULL,
    discount_price DECIMAL(10, 2), -- Optional discounted price
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ORDERS TABLE (Transactions)
-- ============================================
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., ORD-20260104-001
    user_id UUID NOT NULL REFERENCES users(id),
    game_id UUID NOT NULL REFERENCES games(id),
    
    -- Customer details
    customer_email VARCHAR(255),
    customer_phone VARCHAR(20),
    customer_game_id VARCHAR(255), -- UID atau username game
    
    -- Order details
    total_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    final_amount DECIMAL(10, 2) NOT NULL,
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded')),
    payment_method VARCHAR(50), -- e.g., 'bank_transfer', 'e-wallet', 'credit_card'
    payment_status VARCHAR(50) DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
    
    -- Timestamps
    paid_at TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Additional info
    notes TEXT,
    admin_notes TEXT -- Only visible to admin
);

-- ============================================
-- ORDER ITEMS TABLE (Cart Items)
-- ============================================
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    topup_item_id UUID NOT NULL REFERENCES topup_items(id),
    game_id UUID NOT NULL REFERENCES games(id),
    
    -- Snapshot of item at time of purchase
    item_name VARCHAR(255) NOT NULL,
    item_nominal VARCHAR(100) NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SESSIONS TABLE (Optional - for user sessions)
-- ============================================
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES for Performance
-- ============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_users_is_active ON users(is_active);

-- Games indexes
CREATE INDEX idx_games_category ON games(category);
CREATE INDEX idx_games_is_active ON games(is_active);

-- Topup items indexes
CREATE INDEX idx_topup_items_game_id ON topup_items(game_id);
CREATE INDEX idx_topup_items_is_active ON topup_items(is_active);

-- Orders indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_game_id ON orders(game_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Order items indexes
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_topup_item_id ON order_items(topup_item_id);

-- Sessions indexes
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- ============================================
-- TRIGGERS for Updated_at
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for all tables with updated_at
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_games_updated_at BEFORE UPDATE ON games
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_topup_items_updated_at BEFORE UPDATE ON topup_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VIEWS for Common Queries
-- ============================================

-- View: User details with role
CREATE VIEW v_users_with_roles AS
SELECT 
    u.id,
    u.email,
    u.username,
    u.full_name,
    u.phone_number,
    u.is_active,
    u.email_verified,
    u.last_login,
    u.created_at,
    r.role_name,
    r.description as role_description
FROM users u
JOIN roles r ON u.role_id = r.id
WHERE u.deleted_at IS NULL;

-- View: Complete order details
CREATE VIEW v_order_details AS
SELECT 
    o.id as order_id,
    o.order_number,
    o.created_at as order_date,
    o.status,
    o.payment_status,
    o.final_amount,
    u.username,
    u.email,
    g.name as game_name,
    o.customer_game_id,
    o.payment_method
FROM orders o
JOIN users u ON o.user_id = u.id
JOIN games g ON o.game_id = g.id
ORDER BY o.created_at DESC;

-- View: Order items with details
CREATE VIEW v_order_items_details AS
SELECT 
    oi.id,
    oi.order_id,
    o.order_number,
    oi.item_name,
    oi.item_nominal,
    oi.quantity,
    oi.unit_price,
    oi.subtotal,
    g.name as game_name,
    o.status as order_status
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
JOIN games g ON oi.game_id = g.id;

-- ============================================
-- Comments for Documentation
-- ============================================

COMMENT ON TABLE roles IS 'User roles for RBAC (admin, user)';
COMMENT ON TABLE users IS 'User accounts with role-based access';
COMMENT ON TABLE games IS 'Game catalog/products available for top-up';
COMMENT ON TABLE topup_items IS 'Price options for each game';
COMMENT ON TABLE orders IS 'Customer orders/transactions';
COMMENT ON TABLE order_items IS 'Line items for each order';
COMMENT ON TABLE sessions IS 'User session management';

COMMENT ON COLUMN users.password_hash IS 'Bcrypt hashed password';
COMMENT ON COLUMN users.deleted_at IS 'Soft delete timestamp';
COMMENT ON COLUMN orders.order_number IS 'Human-readable order identifier';
COMMENT ON COLUMN orders.customer_game_id IS 'Customer UID or game username';
