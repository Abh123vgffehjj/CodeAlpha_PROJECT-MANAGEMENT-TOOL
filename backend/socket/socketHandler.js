const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initSocket = (io) => {
  // Authenticate socket connections with JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) return next(new Error('Authentication error'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.id})`);

    // Join personal room for private notifications
    socket.join(socket.user._id.toString());

    // Join project room for live task updates
    socket.on('join_project', (projectId) => {
      socket.join(`project_${projectId}`);
      console.log(`${socket.user.name} joined project room: ${projectId}`);
    });

    // Leave project room
    socket.on('leave_project', (projectId) => {
      socket.leave(`project_${projectId}`);
    });

    // Join task room for live comment updates
    socket.on('join_task', (taskId) => {
      socket.join(`task_${taskId}`);
    });

    socket.on('leave_task', (taskId) => {
      socket.leave(`task_${taskId}`);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name}`);
    });
  });
};

module.exports = initSocket;
