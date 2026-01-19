import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { initializeDB, query, isDatabaseAvailable } from './db.js';

dotenv.config();

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database connection
let dbReady = false;
initializeDB().then(success => {
    dbReady = success;
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Midtrans Proxy Server is running',
        database: dbReady ? 'connected' : 'not available'
    });
});

// ============================================
// AUTHENTICATION API ENDPOINTS
// ============================================

// Register new user
app.post('/api/auth/register', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available',
                message: 'Please configure PostgreSQL database'
            });
        }

        const { email, username, password, full_name, phone_number } = req.body;

        // Validation
        if (!email || !username || !password) {
            return res.status(400).json({
                error: 'Email, username, and password are required'
            });
        }

        // Check if email already exists
        const emailCheck = await query(
            'SELECT id FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        if (emailCheck.rowCount > 0) {
            return res.status(400).json({
                error: 'Email sudah terdaftar'
            });
        }

        // Check if username already exists
        const usernameCheck = await query(
            'SELECT id FROM users WHERE username = $1',
            [username.toLowerCase()]
        );

        if (usernameCheck.rowCount > 0) {
            return res.status(400).json({
                error: 'Username sudah digunakan'
            });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Get user role ID (default to 'user')
        const roleQuery = await query(
            'SELECT id FROM roles WHERE role_name = $1',
            ['user']
        );

        if (roleQuery.rowCount === 0) {
            return res.status(500).json({
                error: 'User role not found in database'
            });
        }

        const roleId = roleQuery.rows[0].id;

        // Insert new user
        const insertQuery = `
            INSERT INTO users (
                email,
                username,
                password_hash,
                full_name,
                phone_number,
                role_id,
                is_active,
                email_verified
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id, email, username, full_name, phone_number, is_active, email_verified, created_at
        `;

        const result = await query(insertQuery, [
            email.toLowerCase(),
            username,
            passwordHash,
            full_name || null,
            phone_number || null,
            roleId,
            true,
            false
        ]);

        const newUser = result.rows[0];

        // Get role name for response
        const user = {
            id: newUser.id,
            email: newUser.email,
            username: newUser.username,
            full_name: newUser.full_name,
            phone_number: newUser.phone_number,
            role_name: 'user',
            is_active: newUser.is_active,
            email_verified: newUser.email_verified,
            created_at: newUser.created_at
        };

        res.json({
            success: true,
            user,
            message: 'Registration successful'
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available',
                message: 'Please configure PostgreSQL database'
            });
        }

        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        // Get user with role
        const userQuery = `
            SELECT 
                u.id,
                u.email,
                u.username,
                u.password_hash,
                u.full_name,
                u.phone_number,
                u.is_active,
                u.email_verified,
                u.created_at,
                r.role_name
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.email = $1
        `;

        const result = await query(userQuery, [email.toLowerCase()]);

        if (result.rowCount === 0) {
            return res.status(401).json({
                error: 'Email atau password salah'
            });
        }

        const user = result.rows[0];

        // Check if account is active
        if (!user.is_active) {
            return res.status(403).json({
                error: 'Akun Anda tidak aktif'
            });
        }

        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({
                error: 'Email atau password salah'
            });
        }

        // Update last login
        await query(
            'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
            [user.id]
        );

        // Remove password_hash from response
        const { password_hash, ...userWithoutPassword } = user;

        res.json({
            success: true,
            user: userWithoutPassword,
            message: 'Login successful'
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Get current user (verify session)
app.get('/api/auth/me', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available'
            });
        }

        const userId = req.query.userId;

        if (!userId) {
            return res.status(400).json({
                error: 'User ID is required'
            });
        }

        const userQuery = `
            SELECT 
                u.id,
                u.email,
                u.username,
                u.full_name,
                u.phone_number,
                u.is_active,
                u.email_verified,
                u.created_at,
                r.role_name
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = $1
        `;

        const result = await query(userQuery, [userId]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});




// ============================================
// USER MANAGEMENT API (Admin Only)
// ============================================

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available',
                message: 'Please configure PostgreSQL database'
            });
        }

        const usersQuery = `
            SELECT 
                u.id,
                u.email,
                u.username,
                u.full_name,
                u.phone_number,
                u.is_active,
                u.email_verified,
                u.created_at,
                u.last_login,
                r.role_name
            FROM users u
            JOIN roles r ON u.role_id = r.id
            ORDER BY u.created_at DESC
        `;

        const result = await query(usersQuery);

        res.json({
            success: true,
            users: result.rows,
            count: result.rowCount
        });

    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Delete user (soft delete)
app.delete('/api/users/:userId', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available',
                message: 'Please configure PostgreSQL database'
            });
        }

        const { userId } = req.params;

        // Check if user exists
        const checkQuery = 'SELECT id, email, username FROM users WHERE id = $1';
        const checkResult = await query(checkQuery, [userId]);

        if (checkResult.rowCount === 0) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        const user = checkResult.rows[0];

        // HARD DELETE - Permanently remove from database
        const deleteQuery = 'DELETE FROM users WHERE id = $1';
        await query(deleteQuery, [userId]);

        res.json({
            success: true,
            message: 'User permanently deleted',
            user: {
                id: user.id,
                email: user.email,
                username: user.username
            }
        });

    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// ============================================
// MIDTRANS TRANSACTIONS API (Direct Fetch)
// ============================================

// Get transactions from Midtrans API
app.get('/api/midtrans/transactions', async (req, res) => {
    try {
        const { order_id, email } = req.query;
        const serverKey = process.env.VITE_MIDTRANS_SERVER_KEY;

        if (!serverKey) {
            return res.status(500).json({
                error: 'Midtrans not configured',
                message: 'Server key missing'
            });
        }

        // If specific order_id requested
        if (order_id) {
            const authString = Buffer.from(serverKey + ':').toString('base64');
            const response = await fetch(
                `https://api.sandbox.midtrans.com/v2/${order_id}/status`,
                {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Basic ${authString}`
                    }
                }
            );

            if (!response.ok) {
                return res.status(response.status).json({
                    error: 'Failed to fetch transaction',
                    message: await response.text()
                });
            }

            const transaction = await response.json();

            res.json({
                success: true,
                transaction
            });
        } else {
            // Note: Midtrans doesn't have a direct "list all transactions" endpoint
            // For production, you'd need to implement merchant dashboard access
            // or use transaction notification/webhook to build your own list

            res.json({
                success: true,
                transactions: [],
                message: 'Use order_id parameter to check specific transaction',
                note: 'For transaction list, please check Midtrans Dashboard or implement webhook'
            });
        }

    } catch (error) {
        console.error('Midtrans API error:', error);
        res.status(500).json({
            error: 'Failed to fetch from Midtrans',
            message: error.message
        });
    }
});


// Create Midtrans transaction and get snap token
app.post('/api/midtrans/create-transaction', async (req, res) => {
    try {
        const { orderData } = req.body;

        if (!orderData) {
            return res.status(400).json({
                error: 'orderData is required'
            });
        }

        const serverKey = process.env.VITE_MIDTRANS_SERVER_KEY;
        const environment = process.env.VITE_MIDTRANS_ENV || 'sandbox';

        if (!serverKey) {
            return res.status(500).json({
                error: 'Midtrans Server Key not configured'
            });
        }

        // Create transaction parameters
        const parameter = {
            transaction_details: {
                order_id: orderData.orderId,
                gross_amount: orderData.amount
            },
            item_details: [
                {
                    id: 'ITEM-01',
                    price: Math.floor(orderData.amount / orderData.quantity),
                    quantity: orderData.quantity,
                    name: orderData.itemName
                }
            ],
            customer_details: {
                first_name: orderData.customerDetails.first_name,
                email: orderData.customerDetails.email,
                phone: orderData.customerDetails.phone
            },
            callbacks: {
                finish: `http://localhost:5173/payment?order_id=${orderData.orderId}`
            }
        };

        // Call Midtrans Snap API
        const apiUrl = environment === 'production'
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        const authString = Buffer.from(serverKey + ':').toString('base64');

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Basic ${authString}`
            },
            body: JSON.stringify(parameter)
        });

        const result = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: result.error_messages?.[0] || 'Failed to create transaction',
                details: result
            });
        }

        res.json({
            success: true,
            token: result.token,
            redirect_url: result.redirect_url
        });

    } catch (error) {
        console.error('Error creating transaction:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// ============================================
// ORDERS API ENDPOINTS
// ============================================

// Create new order (save transaction to database)
app.post('/api/orders', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available',
                message: 'Please configure PostgreSQL database to use this feature'
            });
        }

        const {
            order_number,
            game_data,
            customer_data,
            order_data,
            payment_data
        } = req.body;

        // Validate required fields
        if (!order_number || !game_data || !customer_data || !order_data) {
            return res.status(400).json({
                error: 'Missing required fields'
            });
        }

        // Validate game_id is UUID or set to NULL
        let gameId = null;
        if (game_data.game_id) {
            // UUID format regex
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            if (uuidRegex.test(game_data.game_id)) {
                gameId = game_data.game_id;
            } else {
                console.warn('Invalid UUID format for game_id, setting to NULL:', game_data.game_id);
            }
        }

        // Insert order into database
        const orderQuery = `
            INSERT INTO orders (
                order_number, 
                game_id,
                customer_email,
                customer_phone,
                customer_game_id,
                total_amount,
                final_amount,
                status,
                payment_method,
                payment_status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING id, order_number, created_at
        `;

        const orderValues = [
            order_number,
            gameId, // Use validated UUID or NULL
            customer_data.email,
            customer_data.phone,
            customer_data.game_id || '',
            order_data.total_amount,
            order_data.final_amount,
            payment_data?.status || 'pending',
            payment_data?.payment_method || 'unknown',
            payment_data?.payment_status || 'unpaid'
        ];

        const orderResult = await query(orderQuery, orderValues);
        const savedOrder = orderResult.rows[0];

        // Insert order items if provided
        if (order_data.items && order_data.items.length > 0) {
            for (const item of order_data.items) {
                const itemQuery = `
                    INSERT INTO order_items (
                        order_id,
                        game_id,
                        item_name,
                        item_nominal,
                        quantity,
                        unit_price,
                        subtotal
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                `;

                const itemValues = [
                    savedOrder.id,
                    game_data.game_id || null,
                    item.name,
                    item.nominal,
                    item.quantity,
                    item.price,
                    item.price * item.quantity
                ];

                await query(itemQuery, itemValues);
            }
        }

        res.json({
            success: true,
            order: savedOrder,
            message: 'Order created successfully'
        });

    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({
            error: 'Failed to create order',
            message: error.message
        });
    }
});

// Get all orders (with optional email filter)
app.get('/api/orders', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available',
                message: 'Please configure PostgreSQL database to use this feature'
            });
        }

        const { email } = req.query;

        let ordersQuery = `
            SELECT 
                o.id,
                o.order_number,
                o.customer_email,
                o.customer_phone,
                o.customer_game_id,
                o.total_amount,
                o.final_amount,
                o.status,
                o.payment_method,
                o.payment_status,
                o.created_at,
                g.name as game_name,
                g.image_url as game_image
            FROM orders o
            LEFT JOIN games g ON o.game_id = g.id
        `;

        const params = [];

        if (email) {
            ordersQuery += ' WHERE o.customer_email = $1';
            params.push(email);
        }

        ordersQuery += ' ORDER BY o.created_at DESC LIMIT 100';

        const result = await query(ordersQuery, params);

        res.json({
            success: true,
            orders: result.rows,
            count: result.rowCount
        });

    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            error: 'Failed to fetch orders',
            message: error.message
        });
    }
});

// Get specific order details
app.get('/api/orders/:orderId', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available'
            });
        }

        const { orderId } = req.params;

        // Get order details
        const orderQuery = `
            SELECT 
                o.*,
                g.name as game_name,
                g.image_url as game_image,
                g.publisher as game_publisher
            FROM orders o
            LEFT JOIN games g ON o.game_id = g.id
            WHERE o.id = $1 OR o.order_number = $1
        `;

        const orderResult = await query(orderQuery, [orderId]);

        if (orderResult.rowCount === 0) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        const order = orderResult.rows[0];

        // Get order items
        const itemsQuery = `
            SELECT * FROM order_items
            WHERE order_id = $1
        `;

        const itemsResult = await query(itemsQuery, [order.id]);

        res.json({
            success: true,
            order: {
                ...order,
                items: itemsResult.rows
            }
        });

    } catch (error) {
        console.error('Error fetching order details:', error);
        res.status(500).json({
            error: 'Failed to fetch order details',
            message: error.message
        });
    }
});

// Update order status
app.patch('/api/orders/:orderId/status', async (req, res) => {
    try {
        if (!isDatabaseAvailable()) {
            return res.status(503).json({
                error: 'Database not available'
            });
        }

        const { orderId } = req.params;
        const { status, payment_status } = req.body;

        const updateQuery = `
            UPDATE orders
            SET status = COALESCE($1, status),
                payment_status = COALESCE($2, payment_status),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $3 OR order_number = $3
            RETURNING *
        `;

        const result = await query(updateQuery, [status, payment_status, orderId]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        res.json({
            success: true,
            order: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({
            error: 'Failed to update order status',
            message: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Midtrans Proxy Server running on http://localhost:${PORT}`);
    console.log(`📍 API Endpoints:`);
    console.log(`   - POST   /api/midtrans/create-transaction`);
    console.log(`   - POST   /api/orders`);
    console.log(`   - GET    /api/orders`);
    console.log(`   - GET    /api/orders/:orderId`);
    console.log(`   - PATCH  /api/orders/:orderId/status`);
    console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
});


