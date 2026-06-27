import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProject, addMember, removeMember } from '../services/projectService';
import { getTasks, createTask, deleteTask } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import KanbanColumn from '../components/tasks/KanbanColumn';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import TaskForm from '../components/tasks/TaskForm';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Avatar from '../components/ui/Avatar';
import Spinner from '../components/ui/Spinner';
import { getErrorMessage } from '../utils/helpers';

const STATUSES = ['todo', 'inprogress', 'completed'];

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { joinProject, leaveProject, onTaskUpdated, onTaskDeleted } = useSocket();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCreateTask, setShowCreateTask] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const [showAddMember, setShowAddMember] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [removeMemberTarget, setRemoveMemberTarget] = useState(null);
  const [removingMember, setRemovingMember] = useState(false);

  const isOwner = project?.owner?._id === user?._id;

  useEffect(() => {
    fetchData();
    joinProject(id);

    const offUpdate = onTaskUpdated((updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
    });
    const offDelete = onTaskDeleted((taskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    });

    return () => {
      leaveProject(id);
      offUpdate && offUpdate();
      offDelete && offDelete();
    };
  }, [id]);

  const fetchData = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        getProject(id),
        getTasks(id),
      ]);
      setProject(projRes.data.project);
      setTasks(tasksRes.data.tasks);
    } catch (err) {
      toast.error('Failed to load project');
      navigate('/projects');
    }
    setLoading(false);
  };

  const handleCreateTask = async (formData) => {
    setCreatingTask(true);
    try {
      const { data } = await createTask({ ...formData, projectId: id, assignedTo: formData.assignedTo || null });
      setTasks((prev) => [data.task, ...prev]);
      setShowCreateTask(false);
      toast.success('Task created!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setCreatingTask(false);
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    setDeletingTask(true);
    try {
      await deleteTask(deleteTaskTarget._id);
      setTasks((prev) => prev.filter((t) => t._id !== deleteTaskTarget._id));
      toast.success('Task deleted');
      setDeleteTaskTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setDeletingTask(false);
  };

  const handleTaskUpdated = useCallback((updatedTask) => {
    setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    setSelectedTask(updatedTask);
  }, []);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddingMember(true);
    try {
      const { data } = await addMember(id, memberEmail.trim());
      setProject(data.project);
      setMemberEmail('');
      setShowAddMember(false);
      toast.success('Member added!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setAddingMember(false);
  };

  const handleRemoveMember = async () => {
    setRemovingMember(true);
    try {
      const { data } = await removeMember(id, removeMemberTarget._id);
      setProject(data.project);
      setRemoveMemberTarget(null);
      toast.success('Member removed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setRemovingMember(false);
  };

  if (loading) return <Spinner center />;
  if (!project) return null;

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link to="/projects" className="hover:text-blue-600 transition-colors">Projects</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium">{project.name}</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{project.name}</h2>
          {project.description && (
            <p className="text-gray-500 mt-1 text-sm">{project.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isOwner && (
            <>
              <button onClick={() => setShowAddMember(true)} className="btn-secondary flex items-center gap-2 text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Add Member
              </button>
              <Link to={`/projects/${id}/edit`} className="btn-secondary text-sm">Edit</Link>
            </>
          )}
          <button onClick={() => setShowCreateTask(true)} className="btn-primary flex items-center gap-2 text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Task
          </button>
        </div>
      </div>

      {/* Members strip */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm text-gray-500">Members:</span>
        <div className="flex items-center gap-2 flex-wrap">
          {project.members?.map((m) => (
            <div key={m._id} className="flex items-center gap-1.5 bg-gray-100 rounded-full pl-1 pr-2 py-0.5 group">
              <Avatar user={m} size="sm" />
              <span className="text-xs font-medium text-gray-700">{m.name}</span>
              {isOwner && m._id !== project.owner._id && (
                <button
                  onClick={() => setRemoveMemberTarget(m)}
                  className="ml-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kanban board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasksByStatus(status)}
            onTaskClick={setSelectedTask}
            onTaskDelete={setDeleteTaskTarget}
            canDelete={isOwner}
          />
        ))}
      </div>

      {/* Task detail modal */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        members={project.members}
        onTaskUpdated={handleTaskUpdated}
      />

      {/* Create task modal */}
      <Modal isOpen={showCreateTask} onClose={() => setShowCreateTask(false)} title="Create Task">
        <TaskForm
          members={project.members}
          onSubmit={handleCreateTask}
          loading={creatingTask}
          submitLabel="Create Task"
        />
      </Modal>

      {/* Delete task confirm */}
      <ConfirmDialog
        isOpen={!!deleteTaskTarget}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleDeleteTask}
        loading={deletingTask}
        title="Delete Task"
        message={`Delete "${deleteTaskTarget?.title}"?`}
      />

      {/* Add member modal */}
      <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="Add Member" size="sm">
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Member Email</label>
            <input
              type="email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              className="input-field"
              placeholder="colleague@example.com"
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={addingMember}>
            {addingMember ? 'Adding...' : 'Add Member'}
          </button>
        </form>
      </Modal>

      {/* Remove member confirm */}
      <ConfirmDialog
        isOpen={!!removeMemberTarget}
        onClose={() => setRemoveMemberTarget(null)}
        onConfirm={handleRemoveMember}
        loading={removingMember}
        title="Remove Member"
        message={`Remove ${removeMemberTarget?.name} from this project?`}
      />
    </div>
  );
};

export default ProjectDetail;
