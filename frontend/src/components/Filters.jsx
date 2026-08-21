const Filters = ({ filters, onChange }) => {
  const handleField = (field) => (e) => onChange({ ...filters, [field]: e.target.value, page: 1 });

  return (
    <div className="filters-bar">
      <input
        type="text"
        placeholder="Search by title…"
        value={filters.search}
        onChange={handleField('search')}
      />
      <select value={filters.status} onChange={handleField('status')}>
        <option value="">All Status</option>
        <option value="Todo">Todo</option>
        <option value="In Progress">In Progress</option>
        <option value="Done">Done</option>
      </select>
      <select value={filters.priority} onChange={handleField('priority')}>
        <option value="">All Priority</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
      <select value={filters.sortBy} onChange={handleField('sortBy')}>
        <option value="createdAt">Sort: Newest</option>
        <option value="dueDate">Sort: Due Date</option>
        <option value="priority">Sort: Priority</option>
        <option value="title">Sort: Title</option>
      </select>
      <select value={filters.order} onChange={handleField('order')}>
        <option value="desc">Descending</option>
        <option value="asc">Ascending</option>
      </select>
    </div>
  );
};

export default Filters;
