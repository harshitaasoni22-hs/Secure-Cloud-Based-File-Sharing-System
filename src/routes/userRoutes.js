const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUserRole,
  deactivateUser,
  getAuditLogs,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// All routes below require login + admin permissions
router.use(protect);

// @route   GET /api/users
router.get('/', authorize('manage_users'), getAllUsers);

// @route   GET /api/users/audit-logs
router.get('/audit-logs', authorize('manage_users'), getAuditLogs);

// @route   GET /api/users/:id
router.get('/:id', authorize('manage_users'), getUserById);

// @route   PUT /api/users/:id/role
router.put('/:id/role', authorize('manage_users'), updateUserRole);

// @route   PUT /api/users/:id/deactivate
router.put('/:id/deactivate', authorize('manage_users'), deactivateUser);

module.exports = router;