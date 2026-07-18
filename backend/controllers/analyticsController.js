const { Project, Content, User, ActivityLog, Comment } = require('../models');
const { Op } = require('sequelize');

exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Core Counts
    const totalProjects = await Project.count();
    const totalDevelopers = await User.count({ where: { role: 'Developer' } });
    
    // Content states
    const totalContent = await Content.count();
    const activeContent = await Content.count({ where: { status: 'In Progress' } });
    const pendingReviews = await Content.count({ where: { status: 'Review' } });
    const completedContent = await Content.count({ 
      where: { 
        status: { [Op.in]: ['Approved', 'Published'] } 
      } 
    });

    // Upcoming deadlines (within next 30 days)
    const upcomingDeadlinesCount = await Content.count({
      where: {
        deadline: {
          [Op.gte]: new Date().toISOString().split('T')[0]
        }
      }
    });

    // 2. Recent Activities Logs
    const recentActivity = await ActivityLog.findAll({
      limit: 6,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['username', 'role']
        }
      ]
    });

    // 3. User-specific Developer Stats (if req.user is Developer/User role)
    let developerStats = null;
    let developerTasks = [];
    if (req.user && req.user.role === 'Developer') {
      const devId = req.user.id;
      const assignedTasks = await Content.count({ where: { authorId: devId } });
      const tasksInProgress = await Content.count({ where: { authorId: devId, status: 'In Progress' } });
      const devPendingReview = await Content.count({ where: { authorId: devId, status: 'Review' } });
      const devApproved = await Content.count({ where: { authorId: devId, status: { [Op.in]: ['Approved', 'Published'] } } });
      
      const devUpcomingDeadlines = await Content.count({
        where: {
          authorId: devId,
          deadline: { [Op.gte]: new Date().toISOString().split('T')[0] }
        }
      });

      developerStats = {
        assignedTasks,
        tasksInProgress,
        pendingReview: devPendingReview,
        approvedContent: devApproved,
        upcomingDeadlines: devUpcomingDeadlines
      };

      // Developer Work Items
      developerTasks = await Content.findAll({
        where: { authorId: devId },
        limit: 8,
        order: [['deadline', 'ASC']],
        include: [
          {
            model: Project,
            as: 'Project',
            attributes: ['name']
          }
        ]
      });
    }

    // 4. Analytics Datasets (mock/aggregates for charts)
    // Content Progress status count


    const contentProgress = [
      { name: 'New/Assigned', count: await Content.count({ where: { status: { [Op.in]: ['New', 'Assigned'] } } }) },
      { name: 'In Progress', count: activeContent },
      { name: 'Review', count: pendingReviews },
      { name: 'Completed', count: completedContent }
    ];

    // Task completion by Priority
    const taskCompletion = [
      { name: 'Low Priority', count: await Content.count({ where: { priority: 'Low', status: { [Op.in]: ['Approved', 'Published'] } } }) },
      { name: 'Medium Priority', count: await Content.count({ where: { priority: 'Medium', status: { [Op.in]: ['Approved', 'Published'] } } }) },
      { name: 'High Priority', count: await Content.count({ where: { priority: 'High', status: { [Op.in]: ['Approved', 'Published'] } } }) }
    ];

    // Developer Performance (Approved content counts per developer)
    const developersList = await User.findAll({
      where: { role: 'Developer' },
      attributes: ['id', 'username']
    });

    const developerPerformance = [];
    for (const dev of developersList) {
      const approvedCount = await Content.count({
        where: {
          authorId: dev.id,
          status: { [Op.in]: ['Approved', 'Published'] }
        }
      });
      developerPerformance.push({
        name: dev.username,
        count: approvedCount
      });
    }

    // Monthly Published content summary
    const monthlyPublished = [
      { name: 'May', count: 2 },
      { name: 'Jun', count: 3 },
      { name: 'Jul', count: completedContent }
    ];

    res.json({
      managerStats: {
        totalProjects,
        activeContent,
        pendingReviews,
        completedContent,
        totalDevelopers,
        upcomingDeadlines: upcomingDeadlinesCount
      },
      developerStats,
      developerTasks,
      recentActivity,
      chartData: {
        contentProgress,
        taskCompletion,
        developerPerformance,
        monthlyPublished
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving analytics stats', error: error.message });
  }
};
