const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.get('/export', authenticateToken, requireRole(['Admin', 'Manager']), reportController.exportCSV);

module.exports = router;
