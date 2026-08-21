const statusClass = {
  Todo: 'badge-status-todo',
  'In Progress': 'badge-status-inprogress',
  Done: 'badge-status-done',
};

const priorityClass = {
  Low: 'badge-priority-low',
  Medium: 'badge-priority-medium',
  High: 'badge-priority-high',
};

const formatDate = (d) => {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const TaskItem = ({ task, onEdit, onDelete, onComplete }) => {
  return (
    <div className="task-card">
      <div className="task-main">
        <p className={`task-title ${task.status === 'Done' ? 'done' : ''}`}>{task.title}</p>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div>
          <span className={`badge ${statusClass[task.status]}`}>{task.status}</span>
          <span className={`badge ${priorityClass[task.priority]}`}>{task.priority}</span>
        </div>
        {task.dueDate && <p className="task-due">Due: {formatDate(task.dueDate)}</p>}
      </div>
      <div className="task-actions">
        {task.status !== 'Done' && (
          <button className="btn btn-secondary" onClick={() => onComplete(task)}>
            ✓ Done
          </button>
        )}
        <button className="btn btn-secondary" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="btn btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
