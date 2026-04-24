import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
} from 'chart.js';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/dashboard.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip);

const AVATAR_COLORS = ['#4f6ef7', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4'];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, inProgress: 0, chartData: [] });
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        api.getTaskStats(),
        api.getTasks({ limit: 5 }),
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data || []);

      // Load audit logs for activity feed (admin only)
      if (user?.role === 'ADMIN') {
        try {
          const logsRes = await api.getLogs({ limit: 5 });
          setRecentLogs(logsRes.data || []);
        } catch (e) { /* not admin */ }
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  };

  const chartConfig = {
    labels: stats.chartData?.map((d) => d.day) || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: stats.chartData?.map((d) => d.completed) || [0, 0, 0, 0, 0, 0, 0],
        backgroundColor: 'rgba(79, 110, 247, 0.8)',
        borderRadius: 6,
        borderSkipped: false,
        barThickness: 28,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#131a2e', titleColor: '#e8ecf4', bodyColor: '#8892a8', borderColor: '#1e2a4a', borderWidth: 1, cornerRadius: 8, padding: 12 } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#5c6580', font: { size: 12 } }, border: { display: false } },
      y: { grid: { color: 'rgba(30, 42, 74, 0.5)' }, ticks: { color: '#5c6580', font: { size: 12 }, stepSize: 5 }, border: { display: false } },
    },
  };

  const priorityClass = (p) => ({ LOW: 'low', MEDIUM: 'medium', HIGH: 'high', URGENT: 'urgent' }[p] || 'medium');
  const activityDots = ['green', 'blue', 'orange', 'purple', 'red'];

  const formatAction = (log) => {
    const actions = {
      TASK_CREATED: 'created a new task',
      TASK_UPDATED: 'updated a task',
      TASK_DELETED: 'deleted a task',
      MEMBER_INVITED: 'invited a new member',
      ROLE_CHANGED: 'changed a member role',
      STATUS_CHANGED: 'changed member status',
    };
    return actions[log.action] || log.action;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Welcome back, {user?.firstName} — here's what's happening today</p>
          </div>
          <div className="header-actions">
            <div className="search-bar">
              <span className="icon">🔍</span>
              <input type="text" placeholder="Search tasks..." />
            </div>
            <button className="notification-btn">🔔</button>
            <Link to="/tasks" className="btn btn-primary" id="new-task-btn">+ New Task</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card animate-fade-in">
            <div className="stat-card-header">
              <span className="stat-card-label">Total Tasks</span>
              <div className="stat-card-icon blue">📋</div>
            </div>
            <div className="stat-card-value">{stats.total.toLocaleString()}</div>
            <div className="stat-card-change positive">↑ +12.5% this week</div>
          </div>
          <div className="stat-card animate-fade-in" style={{ animationDelay: '50ms' }}>
            <div className="stat-card-header">
              <span className="stat-card-label">Completed</span>
              <div className="stat-card-icon green">✅</div>
            </div>
            <div className="stat-card-value">{stats.completed.toLocaleString()}</div>
            <div className="stat-card-change positive">↑ +8.2% this week</div>
          </div>
          <div className="stat-card animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="stat-card-header">
              <span className="stat-card-label">Pending</span>
              <div className="stat-card-icon orange">⏳</div>
            </div>
            <div className="stat-card-value">{stats.pending.toLocaleString()}</div>
            <div className="stat-card-change negative">↓ -3.1% this week</div>
          </div>
          <div className="stat-card animate-fade-in" style={{ animationDelay: '150ms' }}>
            <div className="stat-card-header">
              <span className="stat-card-label">In Progress</span>
              <div className="stat-card-icon purple">🔄</div>
            </div>
            <div className="stat-card-value">{stats.inProgress.toLocaleString()}</div>
            <div className="stat-card-change positive">↑ +5.7% this week</div>
          </div>
        </div>

        {/* Chart + Activity */}
        <div className="dashboard-grid">
          <div className="chart-card">
            <div className="chart-card-header">
              <h3 className="chart-card-title">Task Completion Overview</h3>
              <div className="chart-toggle">
                <button className="active">This Week</button>
              </div>
            </div>
            <div className="chart-container">
              <Bar data={chartConfig} options={chartOptions} />
            </div>
          </div>

          <div className="activity-card">
            <div className="activity-header">
              <h3 className="activity-title">Recent Activity</h3>
              <a href="#" style={{ fontSize: 'var(--font-sm)', color: 'var(--accent-blue)' }}>View all</a>
            </div>
            <div className="activity-list">
              {recentLogs.length > 0 ? recentLogs.map((log, i) => (
                <div className="activity-item" key={log.id}>
                  <div className={`activity-dot ${activityDots[i % activityDots.length]}`}></div>
                  <div>
                    <div className="activity-text">
                      <strong>{log.user?.firstName} {log.user?.lastName}</strong> {formatAction(log)}
                    </div>
                    <div className="activity-meta">
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              )) : (
                <>
                  <div className="activity-item">
                    <div className="activity-dot green"></div>
                    <div>
                      <div className="activity-text"><strong>Task #247 completed</strong></div>
                      <div className="activity-meta">by {user?.firstName} · 3 min ago</div>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div className="activity-dot blue"></div>
                    <div>
                      <div className="activity-text"><strong>New task assigned</strong></div>
                      <div className="activity-meta">by {user?.firstName} · 18 min ago</div>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div className="activity-dot orange"></div>
                    <div>
                      <div className="activity-text"><strong>Priority changed to High</strong></div>
                      <div className="activity-meta">by {user?.firstName} · 30 min ago</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="recent-tasks-section">
          <div className="recent-tasks-header">
            <h3 className="recent-tasks-title">Recent Tasks</h3>
            <Link to="/tasks" style={{ fontSize: 'var(--font-sm)', color: 'var(--accent-blue)' }}>View all tasks</Link>
          </div>
          {recentTasks.map((task) => (
            <div className="recent-task-item animate-slide-in" key={task.id}>
              <div className={`task-dot`} style={{ background: task.status === 'COMPLETED' ? 'var(--accent-green)' : task.status === 'IN_PROGRESS' ? 'var(--accent-blue)' : 'var(--accent-orange)' }}></div>
              <div className="recent-task-info">
                <div className="recent-task-name">{task.title}</div>
                <div className="recent-task-meta">
                  {task.createdBy?.firstName} {task.createdBy?.lastName} · {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                </div>
              </div>
              <div className="recent-task-badges">
                <span className={`badge badge-${priorityClass(task.priority)}`}>{task.priority}</span>
                {task.assignedUser && (
                  <div className="avatar avatar-sm" style={{ background: AVATAR_COLORS[task.title.length % AVATAR_COLORS.length] }}>
                    {task.assignedUser.firstName[0]}{task.assignedUser.lastName[0]}
                  </div>
                )}
              </div>
            </div>
          ))}
          {recentTasks.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No tasks yet. <Link to="/tasks">Create your first task</Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
