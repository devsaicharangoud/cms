const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.get('/', authenticateToken, taskController.getAllTasks);
router.get('/:id', authenticateToken, taskController.getTaskById);

// Creation, updates, and deletes are protected
router.post('/', authenticateToken, requireRole(['Admin', 'Manager']), taskController.createTask);
router.put('/:id', authenticateToken, taskController.updateTask);
router.delete('/:id', authenticateToken, requireRole(['Admin', 'Manager']), taskController.deleteTask);

module.exports = router;
