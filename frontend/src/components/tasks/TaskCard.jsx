import { formatDate, isOverdue } from '../../utils/helpers';
import Avatar from '../ui/Avatar';

const priorityConfig = {
  low: { cls: 'badge-low', label: 'Low' },
  medium: { cls: 'badge-medium', label: 'Medium' },
  high: { cls: 'badge-high', label: 'High' },
};

const TaskCard = ({ task, onClick, onDelete, canDelete }) => {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      onClick={() => onClick(task)}
      className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-md hover:border-blue-200 transition-all duration-150 group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug">{task.title}</p>
        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task);
            }}
            className="opacity-0 group-hover:opacity-100 flex-shrink-0 p-1 text-gray-300 hover:text-red-500 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {task.description && (
        <p className="text-xs text-gray-400 mb-3 line-clamp-1">{task.description}</p>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className={priorityConfig[task.priority]?.cls || 'badge-medium'}>
          {priorityConfig[task.priority]?.label}
        </span>

        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
              {overdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
            </span>
          )}
          {task.assignedTo && <Avatar user={task.assignedTo} size="sm" />}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
