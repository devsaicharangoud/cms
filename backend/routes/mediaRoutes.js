const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', authenticateToken, mediaController.getAllMedia);
router.post('/upload', authenticateToken, upload.single('file'), mediaController.uploadMedia);
router.delete('/:id', authenticateToken, mediaController.deleteMedia);

module.exports = router;
