const { User, Content, Project, ActivityLog, Task } = require('../models');
const { Op } = require('sequelize');

exports.exportCSV = async (req, res) => {
  try {
    const { type } = req.query; // 'content_performance' | 'user_activity' | 'project_progress' | 'developer_productivity' | 'publishing_reports'

    let csvContent = '';
    let filename = 'report.csv';

    if (type === 'content_performance') {
      const contents = await Content.findAll({
        include: [{ model: User, as: 'Author', attributes: ['username'] }],
      });
      filename = 'content_performance_report.csv';
      csvContent = 'Content ID,Title,Category,Author,Status,Version,Priority,Deadline,Created At\n';
      contents.forEach(c => {
        csvContent += `"${c.id}","${c.title.replace(/"/g, '""')}","${c.category}","${c.Author ? c.Author.username : 'Unassigned'}","${c.status}","${c.version}","${c.priority}","${c.deadline || 'N/A'}","${c.createdAt}"\n`;
      });

    } else if (type === 'user_activity') {
      const logs = await ActivityLog.findAll({
        include: [{ model: User, as: 'User', attributes: ['username', 'role'] }],
        order: [['createdAt', 'DESC']],
        limit: 500,
      });
      filename = 'user_activity_report.csv';
      csvContent = 'Log ID,Username,Role,Action,Entity Type,Entity ID,Created At\n';
      logs.forEach(l => {
        csvContent += `"${l.id}","${l.User ? l.User.username : 'System'}","${l.User ? l.User.role : 'System'}","${l.action.replace(/"/g, '""')}","${l.entityType}","${l.entityId}","${l.createdAt}"\n`;
      });

    } else if (type === 'project_progress') {
      const projects = await Project.findAll({
        include: [
          { model: User, as: 'Owner', attributes: ['username'] },
          { model: Content, as: 'Contents', attributes: ['id', 'status'] },
          { model: Task, as: 'Tasks', attributes: ['id', 'status'] }
        ],
      });
      filename = 'project_progress_report.csv';
      csvContent = 'Project ID,Project Name,Client Name,Owner,Status,Priority,Start Date,Deadline,Total Tasks,Completed Tasks\n';
      projects.forEach(p => {
        const totalTasks = (p.Tasks || []).length;
        const completedTasks = (p.Tasks || []).filter(t => t.status === 'Completed').length;
        csvContent += `"${p.id}","${p.name.replace(/"/g, '""')}","${p.clientName.replace(/"/g, '""')}","${p.Owner ? p.Owner.username : 'N/A'}","${p.status}","${p.priority}","${p.startDate || 'N/A'}","${p.deadline || 'N/A'}","${totalTasks}","${completedTasks}"\n`;
      });

    } else if (type === 'developer_productivity') {
      const developers = await User.findAll({
        where: { role: 'Developer' },
        include: [{ model: Content, as: 'Contents', attributes: ['id', 'status'] }],
      });
      filename = 'developer_productivity_report.csv';
      csvContent = 'Developer ID,Username,Email,Status,Total Tasks,Drafts,Pending Review,Approved/Published\n';
      developers.forEach(d => {
        const total = (d.Contents || []).length;
        const drafts = (d.Contents || []).filter(c => c.status === 'Draft' || c.status === 'In Progress').length;
        const pending = (d.Contents || []).filter(c => c.status === 'Review' || c.status === 'Submitted' || c.status === 'Under Review').length;
        const completed = (d.Contents || []).filter(c => c.status === 'Approved' || c.status === 'Published').length;
        csvContent += `"${d.id}","${d.username}","${d.email}","${d.active ? 'Active' : 'Blocked'}","${total}","${drafts}","${pending}","${completed}"\n`;
      });

    } else if (type === 'publishing_reports') {
      const contents = await Content.findAll({
        attributes: ['status', 'createdAt'],
      });
      filename = 'publishing_report.csv';
      csvContent = 'Status,Count\n';
      const stats = {
        'Draft': 0,
        'Assigned': 0,
        'In Progress': 0,
        'Submitted': 0,
        'Under Review': 0,
        'Approved': 0,
        'Published': 0,
        'Archived': 0,
      };
      contents.forEach(c => {
        if (stats[c.status] !== undefined) {
          stats[c.status]++;
        }
      });
      Object.keys(stats).forEach(k => {
        csvContent += `"${k}","${stats[k]}"\n`;
      });

    } else {
      // General overview default
      const usersCount = await User.count();
      const contentCount = await Content.count();
      const projectCount = await Project.count();
      const taskCount = await Task.count();
      filename = 'cms_overview_report.csv';
      csvContent = 'Metric,Value\n';
      csvContent += `"Total Users","${usersCount}"\n`;
      csvContent += `"Total Content Items","${contentCount}"\n`;
      csvContent += `"Total Projects","${projectCount}"\n`;
      csvContent += `"Total Tasks","${taskCount}"\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ message: 'Server error during report generation', error: error.message });
  }
};
