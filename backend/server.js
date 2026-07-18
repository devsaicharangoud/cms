const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { sequelize, User, Content, Comment, Notification, ActivityLog, Role, Permission, Task, Project } = require('./models');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const projectRoutes = require('./routes/projectRoutes');
const contentRoutes = require('./routes/contentRoutes');
const commentRoutes = require('./routes/commentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const reportRoutes = require('./routes/reportRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const taskRoutes = require('./routes/taskRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const taxonomyRoutes = require('./routes/taxonomyRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/taxonomy', taxonomyRoutes);
app.use('/api/settings', settingsRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server', error: err.message });
});

// Database Sync and Sample Seeding
const seedDatabase = async () => {
  try {
    const userCount = await User.count();
    if (userCount > 0) {
      console.log('Database already has data. Seeding skipped.');
      return;
    }

    console.log('Seeding Enterprise CMS initial data...');

    // 1. Create Permissions
    const permissions = [
      { name: 'create_content', description: 'Create new content tasks or drafts' },
      { name: 'edit_content', description: 'Modify drafts or work items' },
      { name: 'delete_content', description: 'Remove content records permanently' },
      { name: 'approve_content', description: 'Review and approve/reject content submissions' },
      { name: 'publish_content', description: 'Transition content to published state' },
      { name: 'manage_users', description: 'Create, modify, and delete user profiles' },
      { name: 'view_reports', description: 'Inspect analytics reports and performance logs' }
    ];

    const seededPermissions = {};
    for (const p of permissions) {
      const [perm] = await Permission.findOrCreate({ where: { name: p.name }, defaults: p });
      seededPermissions[p.name] = perm;
    }

    // 2. Create Roles
    const rolesList = [
      { name: 'Admin', description: 'Full system control, settings, user management, approvals, publishing' },
      { name: 'Manager', description: 'Project tracking, task creation, developer assignments, review status approval' },
      { name: 'Developer', description: 'Work item execution, draft editing, media attachments uploads, review submission' }
    ];

    const seededRoles = {};
    for (const r of rolesList) {
      const [role] = await Role.findOrCreate({ where: { name: r.name }, defaults: r });
      seededRoles[r.name] = role;
    }

    // 3. Map Permissions to Roles
    // Admin gets all permissions
    await seededRoles['Admin'].setPermissions(Object.values(seededPermissions));
    // Manager gets create, edit, delete, approve, publish, view_reports
    await seededRoles['Manager'].setPermissions([
      seededPermissions['create_content'],
      seededPermissions['edit_content'],
      seededPermissions['delete_content'],
      seededPermissions['approve_content'],
      seededPermissions['publish_content'],
      seededPermissions['view_reports']
    ]);
    // Developer gets create, edit
    await seededRoles['Developer'].setPermissions([
      seededPermissions['create_content'],
      seededPermissions['edit_content']
    ]);

    // 4. Create Users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const managerPassword = await bcrypt.hash('manager123', 10);
    const userPassword = await bcrypt.hash('user123', 10);

    const admin = await User.create({
      username: 'admin',
      email: 'admin@cms.com',
      password: adminPassword,
      role: 'Admin',
      roleId: seededRoles['Admin'].id,
      active: true,
    });

    const manager = await User.create({
      username: 'manager',
      email: 'manager@cms.com',
      password: managerPassword,
      role: 'Manager',
      roleId: seededRoles['Manager'].id,
      active: true,
    });

    const john = await User.create({
      username: 'developer_john',
      email: 'user@cms.com',
      password: userPassword,
      role: 'Developer',
      roleId: seededRoles['Developer'].id,
      active: true,
    });

    const varshini = await User.create({
      username: 'sri_varshini',
      email: 'varshini@cms.com',
      password: userPassword,
      role: 'Developer',
      roleId: seededRoles['Developer'].id,
      active: true,
    });

    // 5. Create Projects
    const project1 = await Project.create({
      name: 'Acme Website Redesign',
      description: 'Corporate portal redesign with blog page integrations and catalog listings.',
      clientName: 'John Acme Corp',
      status: 'In Progress',
      category: 'Marketing',
      priority: 'High',
      startDate: '2026-07-01',
      deadline: '2026-08-15',
      ownerId: manager.id
    });

    const project2 = await Project.create({
      name: 'Delta Cloud Documentation',
      description: 'System guides, architectural setup instructions, load balancers, and developers FAQs.',
      clientName: 'Sarah Delta Systems',
      status: 'In Progress',
      category: 'Tech Documentation',
      priority: 'Medium',
      startDate: '2026-07-10',
      deadline: '2026-09-01',
      ownerId: manager.id
    });

    // 6. Create Content Items / Tasks (Workflow states)
    const content1 = await Content.create({
      title: 'Database Schema Guidelines',
      body: 'Detailed database relations layout including role definitions, soft-deletes, and comment trails.',
      description: 'Enterprise guide for setting up system databases configuration.',
      type: 'Document',
      status: 'Approved',
      category: 'Tech',
      priority: 'High',
      deadline: '2026-08-01',
      authorId: john.id,
      projectId: project2.id,
      seoTitle: 'DB Schema Setup Guidelines',
      seoDescription: 'Guidelines explaining relational models configuration',
      seoKeywords: 'database, schema, guide, sequelize',
      version: 1
    });

    const content2 = await Content.create({
      title: 'Top 10 SaaS SEO Best Practices',
      body: 'Comprehensive checklists on heading styles hierarchy, title tags, page performance, and sitemaps.',
      description: 'SEO guide details tailored for SaaS websites.',
      type: 'Article',
      status: 'In Progress',
      category: 'Marketing',
      priority: 'Medium',
      deadline: '2026-08-10',
      authorId: varshini.id,
      projectId: project1.id,
      seoTitle: 'SaaS SEO Checklists',
      seoDescription: 'SEO checklist rules to rank corporate sites.',
      seoKeywords: 'seo, saas, marketing, layout',
      version: 1
    });

    const content3 = await Content.create({
      title: 'Vite & Tailwind CSS Bundle Analysis',
      body: 'Vite build steps config analysis, css importing, bundle size compression guidelines.',
      description: 'Speed optimization report for vite projects.',
      type: 'Article',
      status: 'Draft',
      category: 'Tech',
      priority: 'Low',
      deadline: '2026-08-20',
      authorId: john.id,
      projectId: project1.id,
      version: 1
    });

    const content4 = await Content.create({
      title: 'Client Management System Specs',
      body: 'System specifications for the content moderation dashboard approvals.',
      description: 'Approval workflows specs.',
      type: 'Document',
      status: 'Review',
      category: 'General',
      priority: 'High',
      deadline: '2026-07-25',
      authorId: varshini.id,
      projectId: project2.id,
      version: 1
    });

    // 7. Create Tasks (for Kanban board/Task Manager)
    await Task.create({
      title: 'Configure DB Connection Pool',
      description: 'Adjust max connections pools settings for concurrent query loads.',
      priority: 'High',
      deadline: '2026-07-20',
      status: 'Assigned',
      projectId: project2.id,
      assignedUserId: john.id
    });

    await Task.create({
      title: 'Design Sidebar Icons and CSS colors',
      description: 'Implement purple accent colors and SVG icons hover transitions.',
      priority: 'Medium',
      deadline: '2026-07-22',
      status: 'Working',
      projectId: project1.id,
      assignedUserId: varshini.id
    });

    await Task.create({
      title: 'Setup Multer File Upload Disk Storage',
      description: 'Configure static server uploads directory creation recursively.',
      priority: 'High',
      deadline: '2026-07-18',
      status: 'Completed',
      projectId: project2.id,
      assignedUserId: john.id
    });

    // 8. Create Comments
    await Comment.create({
      text: 'Schema looks extremely solid. Relational tables mapped out cleanly.',
      contentId: content1.id,
      userId: manager.id,
    });

    await Comment.create({
      text: 'Draft has been generated. Adding image attachments references soon.',
      contentId: content2.id,
      userId: varshini.id,
    });

    // 9. Create Notifications
    await Notification.create({
      userId: john.id,
      message: 'New Task Assigned: "Configure DB Connection Pool"',
      type: 'Assignment',
      isRead: false,
    });

    await Notification.create({
      userId: varshini.id,
      message: 'Content task "Client Management System Specs" submitted under review.',
      type: 'Update',
      isRead: false,
    });

    // 10. Create Activity Logs
    await ActivityLog.create({
      action: 'System initialized and Enterprise CMS models seeded successfully',
      entityType: 'System',
      entityId: 'SYSTEM',
      userId: admin.id,
    });

    await ActivityLog.create({
      action: 'Created Project: Acme Website Redesign',
      entityType: 'Project',
      entityId: project1.id,
      userId: manager.id,
    });

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

sequelize
  .sync({ force: true }) // resets database schemas cleanly on startup
  .then(async () => {
    console.log('Database connected and synchronized successfully.');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to connect/sync database:', err);
  });
