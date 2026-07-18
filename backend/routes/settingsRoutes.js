const express = require('express');
const router = express.Router();
const { Settings, ActivityLog, Role, Permission } = require('../models');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get all settings key-values
router.get('/', authenticateToken, async (req, res) => {
  try {
    const settings = await Settings.findAll();
    const settingsMap = {};
    settings.forEach(s => {
      settingsMap[s.key] = s.value;
    });
    // Add defaults if empty
    if (!settingsMap.site_name) settingsMap.site_name = 'Enterprise CMS Workspace';
    if (!settingsMap.admin_email) settingsMap.admin_email = 'admin@cms.com';
    if (!settingsMap.security_max_login_attempts) settingsMap.security_max_login_attempts = '5';
    if (!settingsMap.security_password_policy) settingsMap.security_password_policy = 'Alphanumeric';
    
    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving system configurations', error: error.message });
  }
});

// Save settings key-values
router.post('/', authenticateToken, requireRole(['Admin']), async (req, res) => {
  try {
    const keys = Object.keys(req.body);
    for (const key of keys) {
      const [setting] = await Settings.findOrCreate({ where: { key } });
      setting.value = String(req.body[key]);
      await setting.save();
    }

    await ActivityLog.create({
      action: `Updated system settings configurations`,
      entityType: 'Settings',
      entityId: 'system',
      userId: req.user.id
    });

    res.json({ message: 'Settings successfully updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating system settings', error: error.message });
  }
});

// List all Roles & Permissions matrix
router.get('/roles', authenticateToken, requireRole(['Admin']), async (req, res) => {
  try {
    const roles = await Role.findAll({
      include: [{
        model: Permission,
        as: 'Permissions',
        attributes: ['id', 'name']
      }]
    });
    const allPermissions = await Permission.findAll();
    res.json({ roles, allPermissions });
  } catch (error) {
    res.status(500).json({ message: 'Error loading roles matrix', error: error.message });
  }
});

// Update Permission Mapping for a Role
router.post('/roles/:id/permissions', authenticateToken, requireRole(['Admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { permissionIds } = req.body; // array of Permission IDs
    const role = await Role.findByPk(id);
    if (!role) {
      return res.status(404).json({ message: 'Role not found' });
    }

    await role.setPermissions(permissionIds);

    await ActivityLog.create({
      action: `Updated permissions matrix mapping for role: ${role.name}`,
      entityType: 'Role',
      entityId: role.id,
      userId: req.user.id
    });

    res.json({ message: 'Role permissions updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error mapping role permissions', error: error.message });
  }
});

module.exports = router;
