import TaskItem from './TaskItem';

const TaskList = ({ tasks, loading, error, onEdit, onDelete, onComplete }) => {
  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        Loading tasks…
      </div>
    );
  }

  if (error) {
    return <div className="state-box">⚠️ {error}</div>;
  }

  if (!tasks || tasks.length === 0) {
    return <div className="state-box">No tasks found. Create your first task to get started 🚀</div>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onComplete={onComplete}
        />
      ))}
    </div>
  );
};

export default TaskList;
