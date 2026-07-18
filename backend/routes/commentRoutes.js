const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { authenticateToken } = require('../middleware/auth');

router.get('/content/:contentId', authenticateToken, commentController.getCommentsByContent);
router.post('/content/:contentId', authenticateToken, commentController.createComment);
router.delete('/:id', authenticateToken, commentController.deleteComment);

module.exports = router;
