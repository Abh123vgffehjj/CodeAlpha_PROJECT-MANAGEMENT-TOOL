import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const token = localStorage.getItem('token');
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

    socketRef.current = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current.on('connect', () => {
      console.log('Socket connected');
    });

    socketRef.current.on('notification', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((c) => c + 1);
      toast(notification.message, { icon: '🔔' });
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('Socket error:', err.message);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [user]);

  const joinProject = (projectId) => {
    socketRef.current?.emit('join_project', projectId);
  };

  const leaveProject = (projectId) => {
    socketRef.current?.emit('leave_project', projectId);
  };

  const joinTask = (taskId) => {
    socketRef.current?.emit('join_task', taskId);
  };

  const leaveTask = (taskId) => {
    socketRef.current?.emit('leave_task', taskId);
  };

  const onTaskUpdated = (callback) => {
    socketRef.current?.on('task_updated', callback);
    return () => socketRef.current?.off('task_updated', callback);
  };

  const onTaskDeleted = (callback) => {
    socketRef.current?.on('task_deleted', callback);
    return () => socketRef.current?.off('task_deleted', callback);
  };

  const onNewComment = (callback) => {
    socketRef.current?.on('new_comment', callback);
    return () => socketRef.current?.off('new_comment', callback);
  };

  const clearUnread = () => setUnreadCount(0);

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        notifications,
        unreadCount,
        clearUnread,
        setNotifications,
        setUnreadCount,
        joinProject,
        leaveProject,
        joinTask,
        leaveTask,
        onTaskUpdated,
        onTaskDeleted,
        onNewComment,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
