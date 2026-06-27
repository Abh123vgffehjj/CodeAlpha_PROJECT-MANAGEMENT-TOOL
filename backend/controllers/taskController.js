const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// Helper: get socket io instance
const getIO = (req) => req.app.get('io');

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate, assignedTo, projectId } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ success: false, message: 'Title and project ID are required.' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || 'medium',
      status: status || 'todo',
      dueDate: dueDate || null,
      assignedTo: assignedTo || null,
      project: projectId,
      createdBy: req.user._id,
    });

    await task.populate('assignedTo createdBy', 'name email avatar');

    // Notify assigned user via socket
    if (assignedTo && assignedTo !== req.user._id.toString()) {
      const notification = await Notification.create({
        message: `You have been assigned a task: "${title}"`,
        receiver: assignedTo,
        type: 'task_assigned',
        link: `/projects/${projectId}`,
      });

      const io = getIO(req);
      if (io) {
        io.to(assignedTo.toString()).emit('notification', notification);
      }
    }

    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
const getTasksByProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo createdBy', 'name email avatar')
      .populate('project', 'name members');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const isMember = task.project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const previousStatus = task.status;
    const previousAssignee = task.assignedTo ? task.assignedTo.toString() : null;

    const { title, description, priority, status, dueDate, assignedTo } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;

    await task.save();
    await task.populate('assignedTo createdBy', 'name email avatar');

    const io = getIO(req);

    // After populate, task.assignedTo is a User object (has ._id)
    const assignedToId = task.assignedTo ? task.assignedTo._id.toString() : null;

    // Notify on status change
    if (status && status !== previousStatus && assignedToId) {
      const notification = await Notification.create({
        message: `Task "${task.title}" status changed to ${status}`,
        receiver: assignedToId,
        type: 'status_changed',
        link: `/projects/${task.project._id}`,
      });
      if (io) {
        io.to(assignedToId).emit('notification', notification);
      }
    }

    // Notify newly assigned user
    if (
      assignedTo &&
      assignedTo !== previousAssignee &&
      assignedTo !== req.user._id.toString()
    ) {
      const notification = await Notification.create({
        message: `You have been assigned to task: "${task.title}"`,
        receiver: assignedTo,
        type: 'task_assigned',
        link: `/projects/${task.project._id}`,
      });
      if (io) {
        io.to(assignedTo.toString()).emit('notification', notification);
      }
    }

    // Emit live task update to project room
    if (io) {
      io.to(`project_${task.project._id}`).emit('task_updated', task);
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const isOwnerOrCreator =
      task.project.owner.toString() === req.user._id.toString() ||
      task.createdBy.toString() === req.user._id.toString();

    if (!isOwnerOrCreator) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task.' });
    }

    const io = getIO(req);
    if (io) {
      io.to(`project_${task.project._id}`).emit('task_deleted', task._id);
    }

    await task.deleteOne();
    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/tasks/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const projects = await Project.find({ members: req.user._id });
    const projectIds = projects.map((p) => p._id);

    const totalTasks = await Task.countDocuments({ project: { $in: projectIds } });
    const completedTasks = await Task.countDocuments({
      project: { $in: projectIds },
      status: 'completed',
    });
    const inProgressTasks = await Task.countDocuments({
      project: { $in: projectIds },
      status: 'inprogress',
    });
    const overdueTasks = await Task.countDocuments({
      project: { $in: projectIds },
      status: { $ne: 'completed' },
      dueDate: { $lt: new Date() },
    });

    res.status(200).json({
      success: true,
      stats: {
        totalProjects: projects.length,
        totalTasks,
        completedTasks,
        pendingTasks: totalTasks - completedTasks,
        inProgressTasks,
        overdueTasks,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasksByProject,
  getTask,
  updateTask,
  deleteTask,
  getDashboardStats,
};
