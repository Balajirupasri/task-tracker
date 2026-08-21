const Analytics = ({ analytics, loading }) => {
  if (loading) {
    return (
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <div className="stat-card" key={i}>
            <div className="stat-label">Loading…</div>
          </div>
        ))}
      </div>
    );
  }

  if (!analytics) return null;

  const { total, completed, pending, completionPercentage } = analytics;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-label">Total Tasks</div>
        <div className="stat-value">{total}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Completed</div>
        <div className="stat-value">{completed}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Pending</div>
        <div className="stat-value">{pending}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Completion</div>
        <div className="stat-value">{completionPercentage}%</div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${completionPercentage}%` }} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
