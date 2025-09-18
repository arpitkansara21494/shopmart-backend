// config/db.js
const mysql = require('mysql2/promise'); // ✅ mysql2 with promise
require('dotenv').config();

// ✅ Create a connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ✅ Test the connection (optional)
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL Database');
    connection.release(); // release the connection back to the pool
  } catch (error) {
    console.error('❌ MySQL connection failed:', error.message);
  }
}

testConnection(); // test on server start

module.exports = pool;
