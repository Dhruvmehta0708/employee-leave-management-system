const pool = require('../config/db');

// GET /api/employees - saare employees ki list (manager ke liye, spec-required route)
// Ye searchEmployees (manager controller) se alag hai - ye plain listing hai bina search filter zaroori kiye
async function getAllEmployees(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, department, role, created_at FROM employees WHERE role = 'employee' ORDER BY name ASC"
    );
    res.json({ success: true, employees: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch employees' });
  }
}

// GET /api/employees/:id - specific employee ki detail
// Access rule: manager kisi ki bhi dekh sakta hai, employee sirf apni khud ki
async function getEmployeeById(req, res) {
  try {
    const { id } = req.params;

    if (req.user.role === 'employee' && Number(id) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, department, role, created_at FROM employees WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, employee: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch employee' });
  }
}

// GET /api/employees/me - apni profile dekhna
async function getMyProfile(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, department, role, created_at FROM employees WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.json({ success: true, employee: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
}

// GET /api/employees/dashboard - dashboard ke liye counts
// Yahan hum 4 alag COUNT queries chala sakte the, lekin ek hi query mein
// CASE WHEN se conditional counting karke DB round-trips kam kar rahe hain
async function getDashboardStats(req, res) {
  try {
    const employeeId = req.user.id;

    const [rows] = await pool.query(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
       FROM leaves WHERE employee_id = ?`,
      [employeeId]
    );

    const [recent] = await pool.query(
      'SELECT * FROM leaves WHERE employee_id = ? ORDER BY created_at DESC LIMIT 5',
      [employeeId]
    );

    res.json({
      success: true,
      stats: rows[0],
      recentActivity: recent
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
}

module.exports = { getAllEmployees, getEmployeeById, getMyProfile, getDashboardStats };
