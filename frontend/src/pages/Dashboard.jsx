import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/taskService';
import { getProjects } from '../services/projectService';
import Spinner from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, icon, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white text-xl flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, projectsRes] = await Promise.all([
          getDashboardStats(),
          getProjects(),
        ]);
        setStats(statsRes.data.stats);
        setRecentProjects(projectsRes.data.projects.slice(0, 4));
      } catch {}
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <Spinner center />;

  const statCards = [
    { label: 'Total Projects', value: stats?.totalProjects, icon: '📁', color: 'bg-blue-500' },
    { label: 'Total Tasks', value: stats?.totalTasks, icon: '📋', color: 'bg-purple-500' },
    { label: 'Completed', value: stats?.completedTasks, icon: '✅', color: 'bg-green-500' },
    { label: 'In Progress', value: stats?.inProgressTasks, icon: '🔄', color: 'bg-yellow-500' },
    { label: 'Pending', value: stats?.pendingTasks, icon: '⏳', color: 'bg-orange-500' },
    { label: 'Overdue', value: stats?.overdueTasks, icon: '⚠️', color: 'bg-red-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-gray-500 mt-1">Here's an overview of your projects and tasks.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Projects</h3>
          <Link to="/projects" className="text-sm text-blue-600 hover:underline font-medium">
            View all →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">📁</p>
            <p className="text-gray-600 font-medium">No projects yet</p>
            <p className="text-gray-400 text-sm mt-1">Create your first project to get started.</p>
            <Link to="/projects" className="btn-primary inline-block mt-4">
              Create Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentProjects.map((project) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="card hover:shadow-md transition-shadow group"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {project.name}
                  </h4>
                  <span className="text-xs text-gray-400">{project.members?.length} member{project.members?.length !== 1 ? 's' : ''}</span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2">
                  {project.description || 'No description'}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
