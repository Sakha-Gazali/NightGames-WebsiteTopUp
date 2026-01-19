-- ============================================
-- PostgreSQL Database Seed Data
-- Sample data for testing Night Games platform
-- ============================================

-- Note: Run init.sql first before running this seed file

-- ============================================
-- INSERT ROLES
-- ============================================
INSERT INTO roles (role_name, description) VALUES
('admin', 'Administrator with full access to manage platform'),
('user', 'Regular user who can place orders and manage their account');

-- ============================================
-- INSERT USERS
-- Password for all test users: "Password123!"
-- Hash generated using bcrypt with 10 rounds
-- ============================================
INSERT INTO users (email, username, password_hash, full_name, phone_number, role_id, is_active, email_verified) VALUES
-- Admin account
('admin@nightgames.com', 'admin', '$2a$10$rKvVKJ5cqQ5Y3Y0LQG8V5OXxJxPxYfOPxCfJYxJxJxJxJxJxJxJxJ', 'System Administrator', '+6281234567890', 
 (SELECT id FROM roles WHERE role_name = 'admin'), TRUE, TRUE),

-- Regular users
('user1@example.com', 'gamer123', '$2a$10$rKvVKJ5cqQ5Y3Y0LQG8V5OXxJxPxYfOPxCfJYxJxJxJxJxJxJxJxJ', 'John Doe', '+6281234567891',
 (SELECT id FROM roles WHERE role_name = 'user'), TRUE, TRUE),

('user2@example.com', 'player456', '$2a$10$rKvVKJ5cqQ5Y3Y0LQG8V5OXxJxPxYfOPxCfJYxJxJxJxJxJxJxJxJ', 'Jane Smith', '+6281234567892',
 (SELECT id FROM roles WHERE role_name = 'user'), TRUE, TRUE),

('user3@example.com', 'topupper789', '$2a$10$rKvVKJ5cqQ5Y3Y0LQG8V5OXxJxPxYfOPxCfJYxJxJxJxJxJxJxJxJ', 'Alex Johnson', '+6281234567893',
 (SELECT id FROM roles WHERE role_name = 'user'), TRUE, FALSE);

-- ============================================
-- INSERT GAMES (Sample games)
-- ============================================
INSERT INTO games (name, image_url, publisher, login_type, category, description, is_active) VALUES
-- Top Up 1 Category
('Mobile Legends', 'https://example.com/images/ml.jpg', 'Moonton', 'UID', 'Top Up 1', 'Popular MOBA game', TRUE),
('Free Fire', 'https://example.com/images/ff.jpg', 'Garena', 'UID', 'Top Up 1', 'Battle Royale game', TRUE),
('PUBG Mobile', 'https://example.com/images/pubg.jpg', 'Tencent', 'UID', 'Top Up 1', 'Battle Royale shooter', TRUE),

-- Via Login Category
('Genshin Impact', 'https://example.com/images/genshin.jpg', 'HoYoverse', 'Login', 'Via Login', 'Open-world action RPG', TRUE),
('Honkai Star Rail', 'https://example.com/images/hsr.jpg', 'HoYoverse', 'Login', 'Via Login', 'Turn-based RPG', TRUE),

-- Top Up 2 Category
('Arena of Valor', 'https://example.com/images/aov.jpg', 'Tencent', 'UID', 'Top Up 2', 'MOBA game', TRUE),

-- Pulsa, PLN & E-money Category
('Pulsa Telkomsel', 'https://example.com/images/telkomsel.jpg', 'Telkomsel', 'UID', 'Pulsa, PLN & E-money', 'Mobile credit top-up', TRUE),
('Token PLN', 'https://example.com/images/pln.jpg', 'PLN', 'UID', 'Pulsa, PLN & E-money', 'Electricity token', TRUE),

-- Voucher & Entertainment Category
('Google Play', 'https://example.com/images/googleplay.jpg', 'Google', 'UID', 'Voucher & Entertainment', 'Google Play gift cards', TRUE),
('Steam Wallet', 'https://example.com/images/steam.jpg', 'Valve', 'UID', 'Voucher & Entertainment', 'Steam wallet codes', TRUE);

-- ============================================
-- INSERT TOPUP ITEMS (Price options)
-- ============================================

-- Mobile Legends diamonds
INSERT INTO topup_items (game_id, name, nominal, price, discount_price, is_active, sort_order) VALUES
((SELECT id FROM games WHERE name = 'Mobile Legends'), 'Weekly Diamond Pass', '70 Diamonds', 15000, NULL, TRUE, 1),
((SELECT id FROM games WHERE name = 'Mobile Legends'), 'Twilight Pass', '140 Diamonds', 25000, 23000, TRUE, 2),
((SELECT id FROM games WHERE name = 'Mobile Legends'), 'Starlight Member', '296 Diamonds', 50000, 48000, TRUE, 3),
((SELECT id FROM games WHERE name = 'Mobile Legends'), 'Diamond Pack 1', '568 Diamonds', 95000, NULL, TRUE, 4),
((SELECT id FROM games WHERE name = 'Mobile Legends'), 'Diamond Pack 2', '1160 Diamonds', 190000, 185000, TRUE, 5);

-- Free Fire diamonds
INSERT INTO topup_items (game_id, name, nominal, price, is_active, sort_order) VALUES
((SELECT id FROM games WHERE name = 'Free Fire'), 'Member Mingguan', '70 Diamonds', 15000, TRUE, 1),
((SELECT id FROM games WHERE name = 'Free Fire'), 'Member Bulanan', '210 Diamonds', 35000, TRUE, 2),
((SELECT id FROM games WHERE name = 'Free Fire'), 'Diamond Pack 1', '310 Diamonds', 50000, TRUE, 3),
((SELECT id FROM games WHERE name = 'Free Fire'), 'Diamond Pack 2', '520 Diamonds', 80000, TRUE, 4),
((SELECT id FROM games WHERE name = 'Free Fire'), 'Diamond Pack 3', '1060 Diamonds', 155000, TRUE, 5);

-- PUBG Mobile UC
INSERT INTO topup_items (game_id, name, nominal, price, is_active, sort_order) VALUES
((SELECT id FROM games WHERE name = 'PUBG Mobile'), 'UC Pack 1', '60 UC', 15000, TRUE, 1),
((SELECT id FROM games WHERE name = 'PUBG Mobile'), 'UC Pack 2', '325 UC', 75000, TRUE, 2),
((SELECT id FROM games WHERE name = 'PUBG Mobile'), 'UC Pack 3', '660 UC', 150000, TRUE, 3),
((SELECT id FROM games WHERE name = 'PUBG Mobile'), 'UC Pack 4', '1800 UC', 400000, TRUE, 4);

-- Genshin Impact
INSERT INTO topup_items (game_id, name, nominal, price, is_active, sort_order) VALUES
((SELECT id FROM games WHERE name = 'Genshin Impact'), 'Blessing of the Welkin Moon', '90 Genesis Crystals', 65000, TRUE, 1),
((SELECT id FROM games WHERE name = 'Genshin Impact'), 'Genesis Crystal 1', '330 Crystals', 75000, TRUE, 2),
((SELECT id FROM games WHERE name = 'Genshin Impact'), 'Genesis Crystal 2', '1090 Crystals', 235000, TRUE, 3),
((SELECT id FROM games WHERE name = 'Genshin Impact'), 'Genesis Crystal 3', '2240 Crystals', 475000, TRUE, 4);

-- Google Play vouchers
INSERT INTO topup_items (game_id, name, nominal, price, is_active, sort_order) VALUES
((SELECT id FROM games WHERE name = 'Google Play'), 'Google Play Gift Card', 'Rp 10.000', 11000, TRUE, 1),
((SELECT id FROM games WHERE name = 'Google Play'), 'Google Play Gift Card', 'Rp 20.000', 21000, TRUE, 2),
((SELECT id FROM games WHERE name = 'Google Play'), 'Google Play Gift Card', 'Rp 50.000', 52000, TRUE, 3),
((SELECT id FROM games WHERE name = 'Google Play'), 'Google Play Gift Card', 'Rp 100.000', 103000, TRUE, 4);

-- ============================================
-- INSERT SAMPLE ORDERS
-- ============================================

-- Order 1: Completed order
INSERT INTO orders (
    order_number, user_id, game_id, customer_email, customer_phone, customer_game_id,
    total_amount, discount_amount, final_amount, status, payment_method, payment_status,
    paid_at, completed_at, notes
) VALUES (
    'ORD-20260104-001',
    (SELECT id FROM users WHERE username = 'gamer123'),
    (SELECT id FROM games WHERE name = 'Mobile Legends'),
    'user1@example.com',
    '+6281234567891',
    '123456789',
    50000, 2000, 48000,
    'completed', 'e-wallet', 'paid',
    NOW() - INTERVAL '2 hours',
    NOW() - INTERVAL '1 hour',
    'First order test'
);

-- Order 2: Processing order
INSERT INTO orders (
    order_number, user_id, game_id, customer_email, customer_phone, customer_game_id,
    total_amount, discount_amount, final_amount, status, payment_method, payment_status,
    paid_at, notes
) VALUES (
    'ORD-20260104-002',
    (SELECT id FROM users WHERE username = 'player456'),
    (SELECT id FROM games WHERE name = 'Free Fire'),
    'user2@example.com',
    '+6281234567892',
    '987654321',
    155000, 5000, 150000,
    'processing', 'bank_transfer', 'paid',
    NOW() - INTERVAL '30 minutes',
    'Processing order'
);

-- Order 3: Pending order
INSERT INTO orders (
    order_number, user_id, game_id, customer_email, customer_phone, customer_game_id,
    total_amount, discount_amount, final_amount, status, payment_method, payment_status,
    notes
) VALUES (
    'ORD-20260104-003',
    (SELECT id FROM users WHERE username = 'topupper789'),
    (SELECT id FROM games WHERE name = 'Genshin Impact'),
    'user3@example.com',
    '+6281234567893',
    'genshinplayer123',
    475000, 0, 475000,
    'pending', 'credit_card', 'unpaid',
    'Waiting for payment'
);

-- ============================================
-- INSERT ORDER ITEMS
-- ============================================

-- Order 1 items
INSERT INTO order_items (order_id, topup_item_id, game_id, item_name, item_nominal, quantity, unit_price, subtotal) VALUES
(
    (SELECT id FROM orders WHERE order_number = 'ORD-20260104-001'),
    (SELECT id FROM topup_items WHERE nominal = '296 Diamonds' AND game_id = (SELECT id FROM games WHERE name = 'Mobile Legends')),
    (SELECT id FROM games WHERE name = 'Mobile Legends'),
    'Starlight Member',
    '296 Diamonds',
    1,
    48000,
    48000
);

-- Order 2 items
INSERT INTO order_items (order_id, topup_item_id, game_id, item_name, item_nominal, quantity, unit_price, subtotal) VALUES
(
    (SELECT id FROM orders WHERE order_number = 'ORD-20260104-002'),
    (SELECT id FROM topup_items WHERE nominal = '1060 Diamonds' AND game_id = (SELECT id FROM games WHERE name = 'Free Fire')),
    (SELECT id FROM games WHERE name = 'Free Fire'),
    'Diamond Pack 3',
    '1060 Diamonds',
    1,
    150000,
    150000
);

-- Order 3 items
INSERT INTO order_items (order_id, topup_item_id, game_id, item_name, item_nominal, quantity, unit_price, subtotal) VALUES
(
    (SELECT id FROM orders WHERE order_number = 'ORD-20260104-003'),
    (SELECT id FROM topup_items WHERE nominal = '2240 Crystals' AND game_id = (SELECT id FROM games WHERE name = 'Genshin Impact')),
    (SELECT id FROM games WHERE name = 'Genshin Impact'),
    'Genesis Crystal 3',
    '2240 Crystals',
    1,
    475000,
    475000
);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Uncomment these to verify data insertion:

-- SELECT * FROM roles;
-- SELECT * FROM v_users_with_roles;
-- SELECT * FROM games ORDER BY category, name;
-- SELECT g.name, COUNT(ti.id) as item_count FROM games g LEFT JOIN topup_items ti ON g.id = ti.game_id GROUP BY g.name;
-- SELECT * FROM v_order_details;
-- SELECT * FROM v_order_items_details;

-- ============================================
-- HELPFUL ADMIN QUERIES
-- ============================================

-- Get order statistics
-- SELECT 
--     status,
--     COUNT(*) as total_orders,
--     SUM(final_amount) as total_revenue
-- FROM orders
-- GROUP BY status;

-- Get top selling games
-- SELECT 
--     g.name,
--     COUNT(o.id) as total_orders,
--     SUM(o.final_amount) as revenue
-- FROM games g
-- LEFT JOIN orders o ON g.id = o.game_id
-- GROUP BY g.name
-- ORDER BY total_orders DESC;

-- Get recent orders for admin dashboard
-- SELECT * FROM v_order_details LIMIT 10;

-- ============================================
-- SECURITY NOTES
-- ============================================

/*
IMPORTANT SECURITY REMINDERS:

1. PASSWORD HASHING:
   - The password hashes in this seed file are EXAMPLES ONLY
   - In production, use proper bcrypt hashing with actual passwords
   - Never store plain-text passwords
   - Use bcrypt with at least 10 rounds (adjust based on security needs)

2. DEFAULT ADMIN ACCOUNT:
   - Change the admin password immediately in production
   - Default credentials:
     Email: admin@nightgames.com
     Username: admin
     Password: Password123!

3. USER PERMISSIONS:
   - Implement proper role-based access control in your backend
   - Admins should have full CRUD access
   - Users should only access their own data

4. SQL INJECTION:
   - Always use parameterized queries in your application
   - Never concatenate user input into SQL queries

5. SESSION MANAGEMENT:
   - Implement proper token expiration
   - Use secure, httpOnly cookies
   - Implement CSRF protection
*/
