const pool = require('../config/db');

// GET /api/manager/pending-leaves - saari pending leaves (poori company ki, MVP ke liye)
async function getPendingLeaves(req, res) {
  try {
    // JOIN isliye kar rahe hain kyunki leaves table mein sirf employee_id hai,
    // employee ka naam/department dikhane ke liye employees table se jodna padega
    const [rows] = await pool.query(
      `SELECT leaves.*, employees.name AS employee_name, employees.department
       FROM leaves
       JOIN employees ON leaves.employee_id = employees.id
       WHERE leaves.status = 'pending'
       ORDER BY leaves.created_at ASC`
    );
    res.json({ success: true, leaves: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch pending leaves' });
  }
}

// PUT /api/leaves/:id/approve
async function approveLeave(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }
    if (rows[0].status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leaves can be approved' });
    }

    await pool.query(
      `UPDATE leaves SET status = 'approved', manager_comments = ? WHERE id = ?`,
      [req.body.comments || null, id]
    );

    res.json({ success: true, message: 'Leave approved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to approve leave' });
  }
}

// PUT /api/leaves/:id/reject
async function rejectLeave(req, res) {
  try {
    const { id } = req.params;

    // Reject karte waqt comment dena required rakha hai - employee ko wajah pata honi chahiye
    if (!req.body.comments) {
      return res.status(400).json({ success: false, message: 'Comments are required when rejecting a leave' });
    }

    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }
    if (rows[0].status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leaves can be rejected' });
    }

    await pool.query(
      `UPDATE leaves SET status = 'rejected', manager_comments = ? WHERE id = ?`,
      [req.body.comments, id]
    );

    res.json({ success: true, message: 'Leave rejected' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to reject leave' });
  }
}

// GET /api/manager/employees?search=... - employee search
async function searchEmployees(req, res) {
  try {
    const { search } = req.query;
    let query = "SELECT id, name, email, department, role FROM employees WHERE role = 'employee'";
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR department LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    const [rows] = await pool.query(query, params);
    res.json({ success: true, employees: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch employees' });
  }
}

// GET /api/manager/employees/:id/leaves - kisi ek employee ki poori history
async function getEmployeeLeaveHistory(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM leaves WHERE employee_id = ? ORDER BY created_at DESC',
      [id]
    );
    res.json({ success: true, leaves: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch employee history' });
  }
}

// GET /api/manager/dashboard - manager dashboard ke liye counts
async function getManagerDashboard(req, res) {
  try {
    const [[employeeCount]] = await pool.query(
      "SELECT COUNT(*) AS total FROM employees WHERE role = 'employee'"
    );

    const [statusCounts] = await pool.query(
      `SELECT
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
       FROM leaves`
    );

    const [recent] = await pool.query(
      `SELECT leaves.*, employees.name AS employee_name
       FROM leaves JOIN employees ON leaves.employee_id = employees.id
       ORDER BY leaves.created_at DESC LIMIT 5`
    );

    res.json({
      success: true,
      stats: {
        totalEmployees: employeeCount.total,
        pending: statusCounts[0].pending || 0,
        approved: statusCounts[0].approved || 0,
        rejected: statusCounts[0].rejected || 0
      },
      recentActivity: recent
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
}

module.exports = {
  getPendingLeaves,
  approveLeave,
  rejectLeave,
  searchEmployees,
  getEmployeeLeaveHistory,
  getManagerDashboard
};
