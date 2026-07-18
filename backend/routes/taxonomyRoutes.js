const express = require('express');
const router = express.Router();
const { Category, Tag, ActivityLog } = require('../models');
const { authenticateToken } = require('../middleware/auth');

// Categories Endpoints
router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving categories', error: error.message });
  }
});

router.post('/categories', authenticateToken, async (req, res) => {
  try {
    const { name, slug } = req.body;
    const cleanSlug = slug || name.trim().toLowerCase().replace(/\s+/g, '-');
    
    const category = await Category.create({ name, slug: cleanSlug });

    await ActivityLog.create({
      action: `Created content category: ${name}`,
      entityType: 'Category',
      entityId: category.id,
      userId: req.user.id
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Error creating category', error: error.message });
  }
});

// Tags Endpoints
router.get('/tags', authenticateToken, async (req, res) => {
  try {
    const tags = await Tag.findAll({ order: [['name', 'ASC']] });
    res.json(tags);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving tags', error: error.message });
  }
});

router.post('/tags', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;
    const tag = await Tag.create({ name });

    await ActivityLog.create({
      action: `Created tag label: ${name}`,
      entityType: 'Tag',
      entityId: tag.id,
      userId: req.user.id
    });

    res.status(201).json(tag);
  } catch (error) {
    res.status(500).json({ message: 'Error creating tag', error: error.message });
  }
});

module.exports = router;
