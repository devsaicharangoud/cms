const sequelize = require('../config/db');
const User = require('./User');
const Project = require('./Project');
const Content = require('./Content');
const Comment = require('./Comment');
const Notification = require('./Notification');
const ActivityLog = require('./ActivityLog');
const VersionHistory = require('./VersionHistory');
const Task = require('./Task');
const Media = require('./Media');
const Category = require('./Category');
const Tag = require('./Tag');
const Settings = require('./Settings');
const Role = require('./Role');
const Permission = require('./Permission');
const Report = require('./Report');

// Define Relationships

// Role & Permission (Many-to-Many)
Role.belongsToMany(Permission, { through: 'RolePermissions', as: 'Permissions', onDelete: 'CASCADE' });
Permission.belongsToMany(Role, { through: 'RolePermissions', as: 'Roles', onDelete: 'CASCADE' });

// User & Role (One-to-Many)
Role.hasMany(User, { foreignKey: 'roleId', as: 'Users' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'UserRole' });

// User & Content (User authors content)
User.hasMany(Content, { foreignKey: 'authorId', as: 'Contents', onDelete: 'CASCADE' });
Content.belongsTo(User, { foreignKey: 'authorId', as: 'Author' });

// User & Project (User owns project)
User.hasMany(Project, { foreignKey: 'ownerId', as: 'Projects', onDelete: 'CASCADE' });
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'Owner' });

// Project & Content (Project has content items)
Project.hasMany(Content, { foreignKey: 'projectId', as: 'Contents', onDelete: 'CASCADE' });
Content.belongsTo(Project, { foreignKey: 'projectId', as: 'Project' });

// Content & Comment (Content has comments)
Content.hasMany(Comment, { foreignKey: 'contentId', as: 'Comments', onDelete: 'CASCADE' });
Comment.belongsTo(Content, { foreignKey: 'contentId' });

// User & Comment (User authored the Comment)
User.hasMany(Comment, { foreignKey: 'userId', as: 'Comments', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'User' });

// Threaded Comments (Self-referential)
Comment.belongsTo(Comment, { foreignKey: 'parentCommentId', as: 'ParentComment', onDelete: 'CASCADE' });
Comment.hasMany(Comment, { foreignKey: 'parentCommentId', as: 'Replies' });

// User & Notification (User receives Notifications)
User.hasMany(Notification, { foreignKey: 'userId', as: 'Notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

// User & ActivityLog (User triggered an action)
User.hasMany(ActivityLog, { foreignKey: 'userId', as: 'ActivityLogs', onDelete: 'CASCADE' });
ActivityLog.belongsTo(User, { foreignKey: 'userId', as: 'User' });

// Content & VersionHistory (Content revision versions)
Content.hasMany(VersionHistory, { foreignKey: 'contentId', as: 'Versions', onDelete: 'CASCADE' });
VersionHistory.belongsTo(Content, { foreignKey: 'contentId' });

// User & VersionHistory (User edits versions)
User.hasMany(VersionHistory, { foreignKey: 'modifiedBy', as: 'Edits', onDelete: 'CASCADE' });
VersionHistory.belongsTo(User, { foreignKey: 'modifiedBy', as: 'Editor' });

// Project & Task (Project tasks)
Project.hasMany(Task, { foreignKey: 'projectId', as: 'Tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'Project' });

// User & Task (User assigned to task)
User.hasMany(Task, { foreignKey: 'assignedUserId', as: 'Tasks', onDelete: 'SET NULL' });
Task.belongsTo(User, { foreignKey: 'assignedUserId', as: 'Assignee' });

// Content & Category (Content category)
Category.hasMany(Content, { foreignKey: 'categoryId', as: 'Contents', onDelete: 'SET NULL' });
Content.belongsTo(Category, { foreignKey: 'categoryId', as: 'Category' });

// Content & Tag (Many-to-Many join)
Content.belongsToMany(Tag, { through: 'ContentTags', as: 'Tags', onDelete: 'CASCADE' });
Tag.belongsToMany(Content, { through: 'ContentTags', as: 'Contents', onDelete: 'CASCADE' });

// User & Media (User uploads media file)
User.hasMany(Media, { foreignKey: 'uploaderId', as: 'MediaItems', onDelete: 'SET NULL' });
Media.belongsTo(User, { foreignKey: 'uploaderId', as: 'Uploader' });

// User & Report (User generates reports)
User.hasMany(Report, { foreignKey: 'generatedById', as: 'Reports', onDelete: 'SET NULL' });
Report.belongsTo(User, { foreignKey: 'generatedById', as: 'Generator' });

module.exports = {
  sequelize,
  User,
  Project,
  Content,
  Comment,
  Notification,
  ActivityLog,
  VersionHistory,
  Task,
  Media,
  Category,
  Tag,
  Settings,
  Role,
  Permission,
  Report,
};
