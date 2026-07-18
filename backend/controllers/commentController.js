const { Comment, Content, User, Notification } = require('../models');

exports.getCommentsByContent = async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { contentId: req.params.contentId },
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'username', 'role', 'profileImage'],
        },
      ],
      order: [['createdAt', 'ASC']],
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { contentId } = req.params;

    const content = await Content.findByPk(contentId);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    const comment = await Comment.create({
      text,
      contentId,
      userId: req.user.id,
    });

    const fullComment = await Comment.findByPk(comment.id, {
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'username', 'role', 'profileImage'],
        },
      ],
    });

    // Notify assigned author if someone else commented on their content
    if (content.authorId && content.authorId !== req.user.id) {
      await Notification.create({
        userId: content.authorId,
        message: `${req.user.username} commented on your task "${content.title}"`,
        type: 'Comment',
      });
    }

    res.status(201).json(fullComment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Only author of comment, manager, or admin can delete
    if (comment.userId !== req.user.id && !['Manager', 'Admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await comment.destroy();
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
