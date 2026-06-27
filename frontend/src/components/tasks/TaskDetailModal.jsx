import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Avatar from '../ui/Avatar';
import Spinner from '../ui/Spinner';
import TaskForm from './TaskForm';
import { getComments, addComment, deleteComment } from '../../services/notificationService';
import { updateTask } from '../../services/taskService';
import { timeAgo, formatDate, statusLabel, priorityLabel, isOverdue } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const TaskDetailModal = ({ task, isOpen, onClose, members, onTaskUpdated }) => {
  const { user } = useAuth();
  const { joinTask, leaveTask, onNewComment } = useSocket();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !task) return;
    fetchComments();
    joinTask(task._id);

    const off = onNewComment((comment) => {
      setComments((prev) => {
        if (prev.find((c) => c._id === comment._id)) return prev;
        return [...prev, comment];
      });
    });

    return () => {
      leaveTask(task._id);
      off && off();
    };
  }, [isOpen, task?._id]);

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const { data } = await getComments(task._id);
      setComments(data.comments);
    } catch {}
    setLoadingComments(false);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);
    try {
      const { data } = await addComment({ text: newComment.trim(), taskId: task._id });
      setComments((prev) => [...prev, data.comment]);
      setNewComment('');
    } catch (err) {
      toast.error('Failed to add comment');
    }
    setSubmittingComment(false);
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleSaveEdit = async (formData) => {
    setSaving(true);
    try {
      const payload = {
        ...formData,
        assignedTo: formData.assignedTo || null,
        dueDate: formData.dueDate || null,
      };
      const { data } = await updateTask(task._id, payload);
      onTaskUpdated(data.task);
      setEditing(false);
      toast.success('Task updated');
    } catch {
      toast.error('Failed to update task');
    }
    setSaving(false);
  };

  if (!task) return null;
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editing ? 'Edit Task' : 'Task Details'} size="lg">
      {editing ? (
        <TaskForm
          defaultValues={{
            title: task.title,
            description: task.description,
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
            assignedTo: task.assignedTo?._id || '',
          }}
          members={members}
          onSubmit={handleSaveEdit}
          loading={saving}
          submitLabel="Update Task"
        />
      ) : (
        <div>
          {/* Task info */}
          <div className="mb-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
              <button
                onClick={() => setEditing(true)}
                className="flex-shrink-0 text-sm text-blue-600 hover:underline"
              >
                Edit
              </button>
            </div>
            {task.description && (
              <p className="text-gray-600 text-sm mb-4">{task.description}</p>
            )}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Status</span>
                <div className="mt-1">
                  <span className={`badge-${task.status}`}>{statusLabel(task.status)}</span>
                </div>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Priority</span>
                <div className="mt-1">
                  <span className={`badge-${task.priority}`}>{priorityLabel(task.priority)}</span>
                </div>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Due Date</span>
                <p className={`mt-1 font-medium ${overdue ? 'text-red-500' : 'text-gray-700'}`}>
                  {task.dueDate ? formatDate(task.dueDate) : '—'}
                  {overdue && ' (Overdue)'}
                </p>
              </div>
              <div>
                <span className="text-gray-400 text-xs uppercase tracking-wide">Assigned To</span>
                <div className="mt-1 flex items-center gap-2">
                  {task.assignedTo ? (
                    <>
                      <Avatar user={task.assignedTo} size="sm" />
                      <span className="text-gray-700 text-sm">{task.assignedTo.name}</span>
                    </>
                  ) : (
                    <span className="text-gray-400">Unassigned</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Comments section */}
          <div className="border-t border-gray-100 pt-4">
            <h4 className="font-semibold text-gray-800 mb-3 text-sm">
              Comments ({comments.length})
            </h4>

            {loadingComments ? (
              <Spinner center />
            ) : (
              <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-1">
                {comments.length === 0 && (
                  <p className="text-gray-400 text-sm text-center py-4">No comments yet.</p>
                )}
                {comments.map((c) => (
                  <div key={c._id} className="flex gap-3">
                    <Avatar user={c.user} size="sm" className="flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-gray-900">{c.user?.name}</span>
                        <span className="text-xs text-gray-400">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5">{c.text}</p>
                    </div>
                    {c.user?._id === user?._id && (
                      <button
                        onClick={() => handleDeleteComment(c._id)}
                        className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add comment form */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <Avatar user={user} size="sm" className="flex-shrink-0 mt-1" />
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="input-field flex-1 text-sm py-1.5"
              />
              <button
                type="submit"
                disabled={!newComment.trim() || submittingComment}
                className="btn-primary px-3 py-1.5 text-sm flex-shrink-0"
              >
                {submittingComment ? <Spinner size="sm" /> : 'Post'}
              </button>
            </form>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default TaskDetailModal;
