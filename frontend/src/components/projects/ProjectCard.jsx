import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/helpers';
import Avatar from '../ui/Avatar';

const ProjectCard = ({ project, onDelete, isOwner }) => {
  return (
    <div className="card hover:shadow-md transition-shadow duration-200 group">
      <div className="flex items-start justify-between mb-3">
        <Link
          to={`/projects/${project._id}`}
          className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-1"
        >
          {project.name}
        </Link>
        {isOwner && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Link
              to={`/projects/${project._id}/edit`}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </Link>
            <button
              onClick={() => onDelete(project)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-500 mb-4 line-clamp-2 min-h-[40px]">
        {project.description || 'No description provided.'}
      </p>

      <div className="flex items-center justify-between">
        {/* Member avatars */}
        <div className="flex -space-x-2">
          {project.members?.slice(0, 4).map((member) => (
            <Avatar key={member._id} user={member} size="sm" className="ring-2 ring-white" />
          ))}
          {project.members?.length > 4 && (
            <div className="w-7 h-7 rounded-full bg-gray-200 ring-2 ring-white flex items-center justify-center text-xs text-gray-600 font-medium">
              +{project.members.length - 4}
            </div>
          )}
        </div>
        <span className="text-xs text-gray-400">{formatDate(project.createdAt)}</span>
      </div>
    </div>
  );
};

export default ProjectCard;
