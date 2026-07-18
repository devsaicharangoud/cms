const { Task, Project, User, ActivityLog } = require('../models');

exports.getAllTasks = async (req, res) => {
  try {
    const { projectId, status, priority, assignedUserId } = req.query;
    const whereClause = {};

    if (projectId) whereClause.projectId = projectId;
    if (status) whereClause.status = status;
    if (priority) whereClause.priority = priority;
    if (assignedUserId) whereClause.assignedUserId = assignedUserId;

    // Developer / Content Creator can only see their assigned tasks (if assignedOnly query parameter is passed)
    if (req.user.role === 'Developer' && req.query.assignedOnly === 'true') {
      whereClause.assignedUserId = req.user.id;
    }

    const tasks = await Task.findAll({
      where: whereClause,
      include: [
        {
          model: Project,
          as: 'Project',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'Assignee',
          attributes: ['id', 'username', 'email', 'role']
        }
      ],
      order: [['deadline', 'ASC'], ['createdAt', 'DESC']]
    });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving tasks list', error: error.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        {
          model: Project,
          as: 'Project',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'Assignee',
          attributes: ['id', 'username', 'email']
        }
      ]
    });

    if (!task) {
      return res.status(404).json({ message: 'Task item not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving task details', error: error.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, priority, deadline, status, projectId, assignedUserId } = req.body;

    const task = await Task.create({
      title,
      description,
      priority: priority || 'Medium',
      deadline,
      status: status || 'New',
      projectId,
      assignedUserId: assignedUserId || null
    });

    await ActivityLog.create({
      action: `Created task: ${title}`,
      entityType: 'Task',
      entityId: task.id,
      userId: req.user.id
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating task record', error: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, priority, deadline, status, projectId, assignedUserId } = req.body;
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task item not found' });
    }

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (deadline !== undefined) task.deadline = deadline;
    if (status) task.status = status;
    if (projectId !== undefined) task.projectId = projectId;
    if (assignedUserId !== undefined) task.assignedUserId = assignedUserId;

    await task.save();

    await ActivityLog.create({
      action: `Updated task: ${task.title} to status: ${task.status}`,
      entityType: 'Task',
      entityId: task.id,
      userId: req.user.id
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating task specifications', error: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task item not found' });
    }

    const taskTitle = task.title;
    await task.destroy();

    await ActivityLog.create({
      action: `Deleted task: ${taskTitle}`,
      entityType: 'Task',
      entityId: req.params.id,
      userId: req.user.id
    });

    res.json({ message: 'Task successfully removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error removing task log', error: error.message });
  }
};
