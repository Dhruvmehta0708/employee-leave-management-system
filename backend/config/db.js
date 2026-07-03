// Ye file MySQL se connection banati hai.
// Pool use kar rahe hain kyunki har request pe naya connection kholna slow hota hai.
// Pool ek "batch" of connections rakhta hai jo reuse hote hain.

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

// Quick check - app start hote hi dekh lo DB connect ho raha hai ya nahi
pool.getConnection()
  .then((conn) => {
    console.log('MySQL connected successfully');
    conn.release();
  })
  .catch((err) => {
    console.error('MySQL connection failed:', err.message);
  });

module.exports = pool;
