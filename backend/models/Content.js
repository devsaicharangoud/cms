const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Content = sequelize.define('Content', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  body: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM('Article', 'Post', 'Document'),
    defaultValue: 'Article',
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Draft', 'Assigned', 'In Progress', 'Submitted', 'Under Review', 'Approved', 'Published', 'Archived'),
    defaultValue: 'Draft',
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM('Low', 'Medium', 'High'),
    defaultValue: 'Medium',
    allowNull: false,
  },
  deadline: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  version: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    allowNull: false,
  },
  featuredImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  attachments: {
    type: DataTypes.TEXT, // stored as JSON string of URLs/names
    allowNull: true,
  },
  seoTitle: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  seoDescription: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  seoKeywords: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING, // legacy field fallback
    defaultValue: 'General',
    allowNull: false,
  },
}, {
  timestamps: true,
  paranoid: true,
});

module.exports = Content;
