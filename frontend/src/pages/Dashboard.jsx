import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Analytics from '../components/Analytics';
import Filters from '../components/Filters';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import Pagination from '../components/Pagination';

const defaultFilters = {
  search: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
};

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters };
      Object.keys(params).forEach((k) => {
        if (params[k] === '') delete params[k];
      });
      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const { data } = await api.get('/tasks/analytics/summary');
      setAnalytics(data.analytics);
    } catch {
      // Silently ignore analytics failure, tasks list error is primary
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const refreshAll = () => {
    fetchTasks();
    fetchAnalytics();
  };

  const handleCreate = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      refreshAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleComplete = async (task) => {
    try {
      await api.patch(`/tasks/${task._id}/complete`);
      refreshAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      setShowForm(false);
      setEditingTask(null);
      refreshAll();
      return true;
    } catch (err) {
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container dashboard">
      <div className="dashboard-header">
        <h1>My Tasks</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + New Task
        </button>
      </div>

      <Analytics analytics={analytics} loading={analyticsLoading} />

      <Filters filters={filters} onChange={setFilters} />

      <TaskList
        tasks={tasks}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onComplete={handleComplete}
      />

      <Pagination
        page={filters.page}
        totalPages={totalPages}
        onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
      />

      {showForm && (
        <TaskForm
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
          submitting={submitting}
        />
      )}
    </div>
  );
};

export default Dashboard;
