const pool = require('../config/db');

// POST /api/leaves - naya leave request banana
async function applyLeave(req, res) {
  try {
    const { leave_type, start_date, end_date, reason } = req.body;
    const employeeId = req.user.id; // token se aaya hua logged-in employee

    if (!leave_type || !start_date || !end_date) {
      return res.status(400).json({ success: false, message: 'leave_type, start_date and end_date are required' });
    }

    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ success: false, message: 'start_date cannot be after end_date' });
    }

    const [result] = await pool.query(
      `INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [employeeId, leave_type, start_date, end_date, reason || null]
    );

    res.status(201).json({ success: true, message: 'Leave request submitted', leaveId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to apply leave' });
  }
}

// GET /api/leaves - logged-in employee ki apni saari leaves (with search/filter)
async function getMyLeaves(req, res) {
  try {
    const employeeId = req.user.id;
    const { status, leave_type } = req.query;

    // Base query, phir filters conditionally add karte hain
    let query = 'SELECT * FROM leaves WHERE employee_id = ?';
    const params = [employeeId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (leave_type) {
      query += ' AND leave_type = ?';
      params.push(leave_type);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, leaves: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch leaves' });
  }
}

// GET /api/leaves/:id - ek specific leave ki detail
async function getLeaveById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    const leave = rows[0];

    // Security check: employee sirf apni khud ki leave dekh sakta hai
    // (manager ke liye alag route hai jo sabki dekh sakta hai)
    if (req.user.role === 'employee' && leave.employee_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, leave });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch leave' });
  }
}

// PUT /api/leaves/:id - sirf pending leave edit ho sakti hai
async function updateLeave(req, res) {
  try {
    const { id } = req.params;
    const { leave_type, start_date, end_date, reason } = req.body;

    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    const leave = rows[0];

    if (leave.employee_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Business rule: approve/reject ho chuki leave edit nahi ho sakti
    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leaves can be edited' });
    }

    await pool.query(
      `UPDATE leaves SET leave_type = ?, start_date = ?, end_date = ?, reason = ?
       WHERE id = ?`,
      [
        leave_type || leave.leave_type,
        start_date || leave.start_date,
        end_date || leave.end_date,
        reason !== undefined ? reason : leave.reason,
        id
      ]
    );

    res.json({ success: true, message: 'Leave updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update leave' });
  }
}

// DELETE /api/leaves/:id - sirf pending leave cancel ho sakti hai
async function cancelLeave(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    const leave = rows[0];

    if (leave.employee_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending leaves can be cancelled' });
    }

    await pool.query('DELETE FROM leaves WHERE id = ?', [id]);
    res.json({ success: true, message: 'Leave cancelled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to cancel leave' });
  }
}

module.exports = { applyLeave, getMyLeaves, getLeaveById, updateLeave, cancelLeave };
