const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('Content Performance', 'User Activity', 'Project Progress', 'Developer Productivity', 'Publishing Reports'),
    allowNull: false,
  },
  parameters: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  filePath: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  generatedById: {
    type: DataTypes.UUID,
    allowNull: true,
  }
}, {
  timestamps: true,
  paranoid: true,
});

module.exports = Report;
