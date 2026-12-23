const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gramrozgar',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+05:30',
});

const connectDB = async () => {
  try {
    const conn = await pool.getConnection();
    console.log(`✅ MySQL Connected: ${process.env.DB_HOST || 'localhost'}`);
    conn.release();
    return true;
  } catch (err) {
    console.error('❌ MySQL Connection Failed:', err.message);
    console.warn('⚠️ Continuing without database connection. Auth and data routes may fail until MySQL is available.');
    return false;
  }
};

module.exports = { pool, connectDB };
