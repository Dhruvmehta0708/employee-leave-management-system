const express = require('express');
const router = express.Router();
const { verifyToken, allowRoles } = require('../middleware/auth');
const { applyLeaveValidation, updateLeaveValidation, rejectValidation } = require('../middleware/validators');
const {
  applyLeave,
  getMyLeaves,
  getLeaveById,
  updateLeave,
  cancelLeave
} = require('../controllers/leaveController');
const { approveLeave, rejectLeave } = require('../controllers/managerController');

// Ye saare routes protected hain - verifyToken pehle chalega har request pe
router.post('/', verifyToken, applyLeaveValidation, applyLeave);
router.get('/', verifyToken, getMyLeaves);
router.get('/:id', verifyToken, getLeaveById);
router.put('/:id', verifyToken, updateLeaveValidation, updateLeave);
router.delete('/:id', verifyToken, cancelLeave);

// Spec ke mutabik approve/reject leave resource ke under hain (PUT /leaves/{id}/approve)
router.put('/:id/approve', verifyToken, allowRoles('manager'), approveLeave);
router.put('/:id/reject', verifyToken, allowRoles('manager'), rejectValidation, rejectLeave);

module.exports = router;
