const { Project, User, ActivityLog } = require('../models');

exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.findAll({
      include: [
        {
          model: User,
          as: 'Owner',
          attributes: ['id', 'username', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'Owner',
          attributes: ['id', 'username', 'email'],
        },
      ],
    });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { name, description, clientName, status, startDate, endDate, ownerId } = req.body;

    const project = await Project.create({
      name,
      description,
      clientName,
      status: status || 'Pending',
      startDate,
      endDate,
      ownerId: ownerId || req.user.id, // defaults to creating user
    });

    await ActivityLog.create({
      action: `Created project: ${name}`,
      entityType: 'Project',
      entityId: project.id,
      userId: req.user.id,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { name, description, clientName, status, startDate, endDate, ownerId } = req.body;
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (clientName) project.clientName = clientName;
    if (status) project.status = status;
    if (startDate !== undefined) project.startDate = startDate;
    if (endDate !== undefined) project.endDate = endDate;
    if (ownerId) project.ownerId = ownerId;

    await project.save();

    await ActivityLog.create({
      action: `Updated project: ${project.name}`,
      entityType: 'Project',
      entityId: project.id,
      userId: req.user.id,
    });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const projectName = project.name;
    await project.destroy();

    await ActivityLog.create({
      action: `Deleted project: ${projectName}`,
      entityType: 'Project',
      entityId: req.params.id,
      userId: req.user.id,
    });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
