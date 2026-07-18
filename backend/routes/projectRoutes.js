const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All authenticated users can view projects
router.get('/', authenticateToken, projectController.getAllProjects);
router.get('/:id', authenticateToken, projectController.getProjectById);

// Only Admins and Managers can create/edit/delete projects
router.post('/', authenticateToken, requireRole(['Admin', 'Manager']), projectController.createProject);
router.put('/:id', authenticateToken, requireRole(['Admin', 'Manager']), projectController.updateProject);
router.delete('/:id', authenticateToken, requireRole(['Admin', 'Manager']), projectController.deleteProject);

module.exports = router;
