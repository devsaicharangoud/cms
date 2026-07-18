const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Allow Admin and Manager to list users (necessary for task assignments)
router.get('/', authenticateToken, requireRole(['Admin', 'Manager']), userController.getAllUsers);
router.get('/:id', authenticateToken, requireRole(['Admin', 'Manager']), userController.getUserById);

// Admin-only operations
router.post('/', authenticateToken, requireRole(['Admin']), userController.createUser);
router.put('/:id', authenticateToken, requireRole(['Admin']), userController.updateUser);
router.delete('/:id', authenticateToken, requireRole(['Admin']), userController.deleteUser);

module.exports = router;
