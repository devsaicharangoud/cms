const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const VersionHistory = sequelize.define('VersionHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  contentId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  bodyText: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  versionNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  modifiedBy: {
    type: DataTypes.UUID,
    allowNull: false,
  },
});

module.exports = VersionHistory;
