import TaskCard from './TaskCard';

const columnConfig = {
  todo: { label: 'To Do', color: 'bg-gray-400', count_color: 'bg-gray-100 text-gray-600' },
  inprogress: { label: 'In Progress', color: 'bg-blue-500', count_color: 'bg-blue-100 text-blue-600' },
  completed: { label: 'Completed', color: 'bg-green-500', count_color: 'bg-green-100 text-green-600' },
};

const KanbanColumn = ({ status, tasks, onTaskClick, onTaskDelete, canDelete }) => {
  const config = columnConfig[status];

  return (
    <div className="flex flex-col bg-gray-50 rounded-xl p-3 min-w-0">
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={`w-2.5 h-2.5 rounded-full ${config.color}`} />
        <span className="font-semibold text-gray-700 text-sm">{config.label}</span>
        <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${config.count_color}`}>
          {tasks.length}
        </span>
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-2 min-h-[80px]">
        {tasks.length === 0 ? (
          <div className="text-center text-gray-400 text-xs py-8 border-2 border-dashed border-gray-200 rounded-lg">
            No tasks
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onClick={onTaskClick}
              onDelete={onTaskDelete}
              canDelete={canDelete}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
