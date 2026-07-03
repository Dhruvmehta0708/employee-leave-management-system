const express = require('express');
const router = express.Router();
const { verifyToken, allowRoles } = require('../middleware/auth');
const {
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  getDashboardStats
} = require('../controllers/employeeController');

// IMPORTANT: specific routes (/me, /dashboard) upar rakhna zaroori hai,
// warna Express '/me' ko bhi ':id' param samajh lega kyunki wahi pehle define hai

router.get('/me', verifyToken, getMyProfile);
router.get('/dashboard', verifyToken, getDashboardStats);

// Spec-required routes - list aur single fetch by id
router.get('/', verifyToken, allowRoles('manager'), getAllEmployees);
router.get('/:id', verifyToken, getEmployeeById);

module.exports = router;
