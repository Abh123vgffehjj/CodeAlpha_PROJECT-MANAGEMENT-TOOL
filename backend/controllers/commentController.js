const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

const getIO = (req) => req.app.get('io');

// @desc    Add comment to task
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const { text, taskId } = req.body;

    if (!text || !taskId) {
      return res.status(400).json({ success: false, message: 'Text and task ID are required.' });
    }

    const task = await Task.findById(taskId).populate('project assignedTo createdBy');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const comment = await Comment.create({
      text,
      user: req.user._id,
      task: taskId,
    });

    await comment.populate('user', 'name email avatar');

    // Notify task assignee if commenter is not assignee
    const notifyUsers = new Set();
    if (task.assignedTo && task.assignedTo._id.toString() !== req.user._id.toString()) {
      notifyUsers.add(task.assignedTo._id.toString());
    }
    if (task.createdBy && task.createdBy._id.toString() !== req.user._id.toString()) {
      notifyUsers.add(task.createdBy._id.toString());
    }

    const io = getIO(req);
    for (const userId of notifyUsers) {
      const notification = await Notification.create({
        message: `${req.user.name} commented on task: "${task.title}"`,
        receiver: userId,
        type: 'comment_added',
        link: `/projects/${task.project._id}`,
      });
      if (io) {
        io.to(userId).emit('notification', notification);
      }
    }

    // Emit comment to task room
    if (io) {
      io.to(`task_${taskId}`).emit('new_comment', comment);
    }

    res.status(201).json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comments for task
// @route   GET /api/comments/:taskId
// @access  Private
const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('user', 'name email avatar')
      .sort({ createdAt: 1 });

    res.status(200).json({ success: true, comments });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private (own comment only)
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete your own comments.' });
    }

    await comment.deleteOne();
    res.status(200).json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { addComment, getComments, deleteComment };
