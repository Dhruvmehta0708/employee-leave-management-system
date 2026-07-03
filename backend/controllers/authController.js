const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// POST /api/auth/register
// Normally company employees register hote hain admin ke through,
// but MVP ke liye ek open register bana rahe hain taaki testing easy ho.
async function register(req, res) {
  try {
    const { name, email, password, department, role, manager_id } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    // Check karo email already exist to nahi karta
    const [existing] = await pool.query('SELECT id FROM employees WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Password ko plain text store karna bahut bada security risk hai
    // isliye bcrypt se hash karke store karte hain
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO employees (name, email, password, department, role, manager_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, department || null, role || 'employee', manager_id || null]
    );

    res.status(201).json({
      success: true,
      message: 'Registered successfully',
      employeeId: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const [rows] = await pool.query('SELECT * FROM employees WHERE email = ?', [email]);

    // Security note: hum "email not found" aur "wrong password" ke liye
    // same generic message dete hain, taaki attacker ko pata na chale
    // ki kaunsa email exist karta hai (user enumeration attack se bachne ke liye)
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Token ke andar sirf zaroori aur non-sensitive info daalte hain
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
}

// POST /api/auth/logout
// JWT stateless hota hai, server pe koi session store nahi hoti,
// isliye actual "logout" frontend pe token delete karke hota hai.
// Ye endpoint sirf consistency ke liye hai (aur future mein token blacklist add kar sakte ho).
function logout(req, res) {
  res.json({ success: true, message: 'Logged out. Please remove the token on client side.' });
}

module.exports = { register, login, logout };
