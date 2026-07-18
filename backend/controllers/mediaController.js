const { Media, User, ActivityLog } = require('../models');
const fs = require('fs');
const path = require('path');

exports.getAllMedia = async (req, res) => {
  try {
    const { folder, search } = req.query;
    const { Op } = require('sequelize');
    const whereClause = {};

    if (folder) {
      whereClause.folder = folder;
    }
    if (search) {
      whereClause.filename = { [Op.like]: `%${search}%` };
    }

    const mediaItems = await Media.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'Uploader',
          attributes: ['id', 'username']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(mediaItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving media logs', error: error.message });
  }
};

exports.uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file asset uploaded.' });
    }

    const { folder = 'General' } = req.body;

    const mediaItem = await Media.create({
      filename: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      mimetype: req.file.mimetype,
      size: req.file.size,
      folder,
      uploaderId: req.user.id
    });

    await ActivityLog.create({
      action: `Uploaded media: ${req.file.originalname}`,
      entityType: 'Media',
      entityId: mediaItem.id,
      userId: req.user.id
    });

    res.status(201).json(mediaItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error uploading file asset', error: error.message });
  }
};

exports.deleteMedia = async (req, res) => {
  try {
    const media = await Media.findByPk(req.params.id);
    if (!media) {
      return res.status(404).json({ message: 'Media item not found' });
    }

    // Try deleting from filesystem
    const filename = path.basename(media.url);
    const localFilePath = path.join(__dirname, '../uploads', filename);

    try {
      if (fs.existsSync(localFilePath)) {
        fs.unlinkSync(localFilePath);
      }
    } catch (fsErr) {
      console.error('Error deleting local media file:', fsErr);
    }

    const mediaName = media.filename;
    await media.destroy();

    await ActivityLog.create({
      action: `Deleted media: ${mediaName}`,
      entityType: 'Media',
      entityId: req.params.id,
      userId: req.user.id
    });

    res.json({ message: 'Media item successfully removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error removing media file', error: error.message });
  }
};
