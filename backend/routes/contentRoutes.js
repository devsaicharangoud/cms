const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All authenticated users can list and view content
router.get('/', authenticateToken, contentController.getAllContent);
router.get('/:id', authenticateToken, contentController.getContentById);

// Only Admin and Managers can create new content items, supporting single file uploads
router.post(
  '/',
  authenticateToken,
  requireRole(['Admin', 'Manager']),
  upload.single('file'),
  contentController.createContent
);

// Updates are accessible to:
// - Admin and Manager (full edits)
// - Content assignee (can update status and body)
router.put(
  '/:id',
  authenticateToken,
  upload.single('file'),
  contentController.updateContent
);

// Only Admin and Managers can delete content
router.delete('/:id', authenticateToken, requireRole(['Admin', 'Manager']), contentController.deleteContent);

module.exports = router;
