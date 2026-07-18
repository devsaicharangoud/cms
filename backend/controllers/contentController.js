const { Content, User, Project, Notification, ActivityLog, VersionHistory } = require('../models');
const path = require('path');

exports.getAllContent = async (req, res) => {
  try {
    const { category, type, status, projectId, priority } = req.query;
    const whereClause = {};

    if (category) whereClause.category = category;
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;
    if (projectId) whereClause.projectId = projectId;
    if (priority) whereClause.priority = priority;

    if (req.user.role === 'Developer' && req.query.assignedOnly === 'true') {
      whereClause.authorId = req.user.id;
    }

    const contents = await Content.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'Author',
          attributes: ['id', 'username', 'email', 'role'],
        },
        {
          model: Project,
          as: 'Project',
          attributes: ['id', 'name', 'clientName'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(contents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getContentById = async (req, res) => {
  try {
    const content = await Content.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'Author',
          attributes: ['id', 'username', 'email', 'role'],
        },
        {
          model: Project,
          as: 'Project',
          attributes: ['id', 'name', 'clientName'],
        },
        {
          model: VersionHistory,
          as: 'Versions',
          include: [
            {
              model: User,
              as: 'Editor',
              attributes: ['username'],
            }
          ],
          order: [['versionNumber', 'DESC']],
        }
      ],
    });

    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    res.json(content);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createContent = async (req, res) => {
  try {
    const { title, body, type, status, category, authorId, projectId, priority, deadline, slug, description, seoTitle, seoDescription, seoKeywords, tags } = req.body;
    const { Tag } = require('../models');

    let filePath = null;
    let fileType = null;
    let fileSize = null;
    let featuredImage = null;

    if (req.file) {
      filePath = `/uploads/${req.file.filename}`;
      fileType = req.file.mimetype;
      fileSize = req.file.size;
      if (req.file.mimetype.startsWith('image/')) {
        featuredImage = `/uploads/${req.file.filename}`;
      }
    }

    const cleanSlug = slug || title.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const content = await Content.create({
      title,
      body,
      type: type || 'Article',
      status: status || 'Draft',
      category: category || 'General',
      priority: priority || 'Medium',
      deadline: deadline || null,
      authorId: authorId || null,
      projectId: projectId || null,
      filePath,
      fileType,
      fileSize,
      featuredImage,
      slug: cleanSlug,
      description,
      seoTitle: seoTitle || title,
      seoDescription: seoDescription || description,
      seoKeywords,
      version: 1
    });

    // Handle Tags association
    if (tags) {
      const tagNames = tags.split(',').map(t => t.trim()).filter(Boolean);
      const tagsList = [];
      for (const name of tagNames) {
        const [tag] = await Tag.findOrCreate({ where: { name } });
        tagsList.push(tag);
      }
      await content.setTags(tagsList);
    }

    // Create Initial Version Log
    if (body) {
      await VersionHistory.create({
        contentId: content.id,
        bodyText: body,
        versionNumber: 1,
        modifiedBy: req.user.id,
      });
    }

    // Activity Log
    await ActivityLog.create({
      action: `Created task content: ${title}`,
      entityType: 'Content',
      entityId: content.id,
      userId: req.user.id,
    });

    // Notify assigned developer
    if (authorId) {
      await Notification.create({
        userId: authorId,
        message: `New Task Assigned: "${title}"`,
        type: 'Assignment',
      });
    }

    res.status(201).json(content);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateContent = async (req, res) => {
  try {
    const { title, body, type, status, category, authorId, projectId, priority, deadline, slug, description, seoTitle, seoDescription, seoKeywords, tags } = req.body;
    const { Tag } = require('../models');
    const content = await Content.findByPk(req.params.id);

    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    const isAuthor = content.authorId === req.user.id;
    const isManagerOrAdmin = ['Manager', 'Admin'].includes(req.user.role);

    if (!isManagerOrAdmin && !isAuthor) {
      return res.status(403).json({ message: 'Forbidden: You cannot modify this content' });
    }

    const oldAuthorId = content.authorId;
    const oldBody = content.body;
    const oldStatus = content.status;

    let bodyChanged = false;

    if (isManagerOrAdmin) {
      if (title) content.title = title;
      if (body !== undefined && body !== oldBody) {
        content.body = body;
        bodyChanged = true;
      }
      if (type) content.type = type;
      if (status) content.status = status;
      if (category) content.category = category;
      if (priority) content.priority = priority;
      if (deadline !== undefined) content.deadline = deadline;
      if (authorId !== undefined) content.authorId = authorId;
      if (projectId !== undefined) content.projectId = projectId;
      if (slug) content.slug = slug;
      if (description !== undefined) content.description = description;
      if (seoTitle) content.seoTitle = seoTitle;
      if (seoDescription) content.seoDescription = seoDescription;
      if (seoKeywords) content.seoKeywords = seoKeywords;

      if (req.file) {
        content.filePath = `/uploads/${req.file.filename}`;
        content.fileType = req.file.mimetype;
        content.fileSize = req.file.size;
        if (req.file.mimetype.startsWith('image/')) {
          content.featuredImage = `/uploads/${req.file.filename}`;
        }
      }
    } else {
      // Developer updating status or editing draft body
      if (status) content.status = status;
      if (body !== undefined && body !== oldBody) {
        content.body = body;
        bodyChanged = true;
      }
    }

    // Handle tags updating
    if (tags !== undefined) {
      const tagNames = tags.split(',').map(t => t.trim()).filter(Boolean);
      const tagsList = [];
      for (const name of tagNames) {
        const [tag] = await Tag.findOrCreate({ where: { name } });
        tagsList.push(tag);
      }
      await content.setTags(tagsList);
    }

    // Save versions history if text changes
    if (bodyChanged) {
      content.version = (content.version || 1) + 1;
      await VersionHistory.create({
        contentId: content.id,
        bodyText: content.body,
        versionNumber: content.version,
        modifiedBy: req.user.id,
      });
    }

    await content.save();

    // Log Activity
    await ActivityLog.create({
      action: `Updated content task: ${content.title} (v${content.version})`,
      entityType: 'Content',
      entityId: content.id,
      userId: req.user.id,
    });

    // Handle Workflow Notifications
    if (status && status !== oldStatus) {
      // Developer submits for review
      if (status === 'Review' && isAuthor) {
        // notify project owner (manager)
        let notifyId = null;
        if (content.projectId) {
          const proj = await Project.findByPk(content.projectId);
          if (proj) notifyId = proj.ownerId;
        }
        if (notifyId) {
          await Notification.create({
            userId: notifyId,
            message: `Content Submitted for Review: "${content.title}" by ${req.user.username}`,
            type: 'Update',
          });
        }
      }
      // Manager updates status: Approved, Changes Requested, Published, etc.
      if (isManagerOrAdmin && content.authorId) {
        let alertMsg = `Task "${content.title}" updated to status: ${status}`;
        if (status === 'Changes Requested') {
          alertMsg = `Review Feedback: Revision requested on "${content.title}"`;
        } else if (status === 'Approved') {
          alertMsg = `Content Approved: "${content.title}" is approved by manager`;
        }
        await Notification.create({
          userId: content.authorId,
          message: alertMsg,
          type: 'Update',
        });
      }
    }

    // Handle Assignment notifications
    if (isManagerOrAdmin && authorId && authorId !== oldAuthorId) {
      await Notification.create({
        userId: authorId,
        message: `New Task Assigned: "${content.title}"`,
        type: 'Assignment',
      });
    }

    res.json(content);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteContent = async (req, res) => {
  try {
    const content = await Content.findByPk(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    const title = content.title;
    await content.destroy();

    await ActivityLog.create({
      action: `Deleted task content: ${title}`,
      entityType: 'Content',
      entityId: req.params.id,
      userId: req.user.id,
    });

    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
