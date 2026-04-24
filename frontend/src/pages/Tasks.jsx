import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/tasks.css';

const AVATAR_COLORS = ['#4f6ef7', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4'];

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filter, setFilter] = useState({ status: '', priority: '', assignedUserId: '', page: 1 });
  const [activeTab, setActiveTab] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState({
    title: '', description: '', priority: 'MEDIUM', status: 'PENDING', assignedUserId: '', dueDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadTasks(); loadMembers(); }, [filter, activeTab]);

  const loadTasks = async () => {
    try {
      const params = { page: filter.page, limit: 10 };
      if (activeTab !== 'ALL') params.status = activeTab;
      if (filter.priority) params.priority = filter.priority;
      if (filter.assignedUserId) params.assignedUserId = filter.assignedUserId;
      const res = await api.getTasks(params);
      setTasks(res.data || []);
      setPagination(res.pagination || {});
    } catch (err) {
      console.error(err);
    }
  };

  const loadMembers = async () => {
    try {
      const res = await api.getTeamMembers({ limit: 100 });
      setMembers(res.data || []);
    } catch (e) { /* not authorized */ }
  };

  const openCreate = () => {
    setEditTask(null);
    setForm({ title: '', description: '', priority: 'MEDIUM', status: 'PENDING', assignedUserId: '', dueDate: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      assignedUserId: task.assignedUserId || '',
      dueDate: task.dueDate ? task.dueDate.substring(0, 10) : '',
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = { ...form };
      if (payload.dueDate) payload.dueDate = new Date(payload.dueDate).toISOString();
      else delete payload.dueDate;
      if (!payload.assignedUserId) delete payload.assignedUserId;

      if (editTask) {
        await api.updateTask(editTask.id, payload);
      } else {
        await api.createTask(payload);
      }
      setShowModal(false);
      loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.deleteTask(id);
      loadTasks();
    } catch (err) {
      alert(err.message);
    }
  };

  const statusClass = (s) => ({ PENDING: 'pending', IN_PROGRESS: 'in-progress', COMPLETED: 'completed' }[s] || '');
  const priorityClass = (p) => ({ LOW: 'low', MEDIUM: 'medium', HIGH: 'high', URGENT: 'urgent' }[p] || '');
  const canModify = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Task Management</h1>
            <p className="page-subtitle">Manage, assign and track all tasks across your organization</p>
          </div>
          <div className="header-actions">
            <div className="search-bar">
              <span className="icon">🔍</span>
              <input type="text" placeholder="Search tasks..." />
            </div>
            <button className="notification-btn">🔔</button>
            {canModify && (
              <button className="btn btn-primary" onClick={openCreate} id="create-task-btn">+ Create Task</button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="task-filter-bar">
          <div className="task-tabs">
            {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map((tab) => (
              <button
                key={tab}
                className={`task-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => { setActiveTab(tab); setFilter({ ...filter, page: 1 }); }}
              >
                {tab === 'ALL' ? 'All Tasks' : tab === 'IN_PROGRESS' ? 'In Progress' : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <div className="task-filters">
            <select className="select-field" value={filter.priority} onChange={(e) => setFilter({ ...filter, priority: e.target.value, page: 1 })}>
              <option value="">Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
            <select className="select-field" value={filter.assignedUserId} onChange={(e) => setFilter({ ...filter, assignedUserId: e.target.value, page: 1 })}>
              <option value="">Assigned to</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="task-table-container">
          {tasks.length > 0 ? (
            <table className="task-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assignee</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="animate-fade-in">
                    <td>
                      <div className="task-name">{task.title}</div>
                      <div className="task-project">{task.description?.substring(0, 40) || 'No description'}</div>
                    </td>
                    <td>
                      <span className={`badge badge-${statusClass(task.status)}`}>
                        {task.status === 'IN_PROGRESS' ? 'In Progress' : task.status.charAt(0) + task.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${priorityClass(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      {task.assignedUser ? (
                        <div className="task-assignee">
                          <div className="avatar avatar-sm" style={{ background: AVATAR_COLORS[task.assignedUser.firstName.charCodeAt(0) % AVATAR_COLORS.length] }}>
                            {task.assignedUser.firstName[0]}{task.assignedUser.lastName[0]}
                          </div>
                          <span style={{ fontSize: 'var(--font-sm)' }}>{task.assignedUser.firstName}</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span className={`task-due ${task.dueDate && new Date(task.dueDate) < new Date() ? 'overdue' : ''}`}>
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </span>
                    </td>
                    <td>
                      <div className="task-actions">
                        <button className="btn-icon" onClick={() => openEdit(task)} title="Edit">✏️</button>
                        {canModify && (
                          <button className="btn-icon" onClick={() => handleDelete(task.id)} title="Delete" style={{ color: 'var(--accent-red)' }}>🗑️</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <div className="empty-state-text">No tasks found</div>
              <div className="empty-state-sub">Create a new task to get started</div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button className="pagination-btn" disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>← Prev</button>
            <span className="pagination-info">Page {pagination.page} of {pagination.totalPages}</span>
            <button className="pagination-btn" disabled={filter.page >= pagination.totalPages} onClick={() => setFilter({ ...filter, page: filter.page + 1 })}>Next →</button>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{editTask ? 'Edit Task' : 'Create New Task'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              {error && <div className="auth-error" style={{ marginBottom: '1rem' }}>{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="input-group">
                    <label>Task Title</label>
                    <input id="task-title" type="text" className="input-field" placeholder="Add a clear task title..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                  </div>
                  <div className="input-group">
                    <label>Description</label>
                    <textarea className="input-field" placeholder="Describe what needs to be done..." rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
                  </div>
                  <div className="task-modal-grid">
                    <div className="input-group">
                      <label>Priority</label>
                      <select className="select-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Status</label>
                      <select className="select-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div className="task-modal-grid">
                    <div className="input-group">
                      <label>Assign To</label>
                      <select className="select-field" value={form.assignedUserId} onChange={(e) => setForm({ ...form, assignedUserId: e.target.value })}>
                        <option value="">Select member...</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Due Date</label>
                      <input type="date" className="input-field" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={loading} id="submit-task">
                    {loading ? 'Saving...' : editTask ? 'Update Task' : '+ Create Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
