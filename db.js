import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'nightgames_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    // Connection pool settings
    max: 20, // Maximum number of clients in pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
};

// Create connection pool
let pool = null;
let dbAvailable = false;

// Initialize database connection
export async function initializeDB() {
    try {
        pool = new Pool(dbConfig);

        // Test connection
        const client = await pool.connect();
        await client.query('SELECT NOW()');
        client.release();

        dbAvailable = true;
        console.log('✅ Database connected successfully');
        console.log(`📊 Connected to: ${dbConfig.database} at ${dbConfig.host}:${dbConfig.port}`);

        return true;
    } catch (error) {
        dbAvailable = false;
        console.warn('⚠️  Database connection failed:', error.message);
        console.warn('📝 App will continue without database features');
        console.warn('💡 To enable database, ensure PostgreSQL is running and configured in .env');
        return false;
    }
}

// Query helper function
export async function query(text, params) {
    if (!dbAvailable) {
        throw new Error('Database not available. Please check PostgreSQL connection.');
    }

    try {
        const start = Date.now();
        const res = await pool.query(text, params);
        const duration = Date.now() - start;

        console.log('Executed query', { text, duration, rows: res.rowCount });
        return res;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
}

// Get client from pool for transactions
export async function getClient() {
    if (!dbAvailable) {
        throw new Error('Database not available');
    }
    return await pool.connect();
}

// Check if database is available
export function isDatabaseAvailable() {
    return dbAvailable;
}

// Close database connection (for graceful shutdown)
export async function closeDB() {
    if (pool) {
        await pool.end();
        console.log('Database connection pool closed');
    }
}

// Export pool for advanced usage
export { pool };
