const express = require('express');
const router = express.Router();
const { verifyToken, allowRoles } = require('../middleware/auth');
const {
  getPendingLeaves,
  searchEmployees,
  getEmployeeLeaveHistory,
  getManagerDashboard
} = require('../controllers/managerController');

// Har route pe do middleware chal rahe hain:
// 1. verifyToken - login hona chahiye
// 2. allowRoles('manager') - sirf manager role allowed hai
// Note: approve/reject ab routes/leaveRoutes.js mein hai (PUT /leaves/:id/approve)
// kyunki wo leave resource ka hi action hai - spec ke path se match karta hai
router.get('/pending-leaves', verifyToken, allowRoles('manager'), getPendingLeaves);
router.get('/employees', verifyToken, allowRoles('manager'), searchEmployees);
router.get('/employees/:id/leaves', verifyToken, allowRoles('manager'), getEmployeeLeaveHistory);
router.get('/dashboard', verifyToken, allowRoles('manager'), getManagerDashboard);

module.exports = router;
