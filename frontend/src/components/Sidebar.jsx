import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AVATAR_COLORS = [
  '#4f6ef7', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4',
];

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(firstName, lastName) {
  return `${(firstName || '')[0] || ''}${(lastName || '')[0] || ''}`.toUpperCase();
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = getInitials(user?.firstName, user?.lastName);
  const color = getAvatarColor(user?.email || '');

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">⚡</div>
        <span className="sidebar-logo-text">OrgaFlow</span>
        {user?.role === 'ADMIN' && <span className="badge badge-admin" style={{ marginLeft: 8, fontSize: '0.6rem' }}>ADMIN</span>}
      </div>

      {/* Main Menu */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">MAIN MENU</div>
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="sidebar-icon">📊</span>
          Dashboard
        </NavLink>
        <NavLink to="/tasks" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="sidebar-icon">✅</span>
          Tasks
          <span className="sidebar-badge">24</span>
        </NavLink>
        <NavLink to="/team" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <span className="sidebar-icon">👥</span>
          Team
        </NavLink>
        <div className="sidebar-link disabled">
          <span className="sidebar-icon">📈</span>
          Analytics
        </div>
        <div className="sidebar-link disabled">
          <span className="sidebar-icon">📅</span>
          Calendar
        </div>
        <div className="sidebar-link disabled">
          <span className="sidebar-icon">⚙️</span>
          Settings
        </div>

        <div className="sidebar-section-label" style={{ marginTop: '1.5rem' }}>WORKSPACE</div>
        <div className="sidebar-link disabled">
          <span className="sidebar-icon">📁</span>
          Projects
        </div>
        <div className="sidebar-link disabled">
          <span className="sidebar-icon">📋</span>
          Reports
        </div>
      </nav>

      {/* User */}
      <div className="sidebar-user">
        <div className="avatar" style={{ background: color }}>{initials}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
          <div className="sidebar-user-role">{user?.role}</div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout} title="Logout">🚪</button>
      </div>

      <style>{`
        .sidebar {
          width: 250px;
          height: 100vh;
          position: sticky;
          top: 0;
          background: var(--bg-sidebar);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: 1.25rem 0;
          overflow-y: auto;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          padding: 0 1.25rem;
          margin-bottom: 1.75rem;
        }

        .sidebar-logo-icon {
          width: 32px;
          height: 32px;
          background: var(--accent-blue);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
        }

        .sidebar-logo-text {
          font-size: var(--font-lg);
          font-weight: 700;
          color: var(--text-white);
        }

        .sidebar-nav {
          flex: 1;
          padding: 0 0.75rem;
        }

        .sidebar-section-label {
          padding: 0 0.75rem;
          margin-bottom: 0.5rem;
          font-size: 0.6875rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 0.75rem;
          border-radius: var(--radius-md);
          font-size: var(--font-base);
          font-weight: 500;
          color: var(--text-secondary);
          text-decoration: none;
          transition: all var(--transition-fast);
          margin-bottom: 2px;
          cursor: pointer;
        }
        .sidebar-link:hover {
          background: rgba(79, 110, 247, 0.08);
          color: var(--text-primary);
        }
        .sidebar-link.active {
          background: rgba(79, 110, 247, 0.12);
          color: var(--accent-blue);
          font-weight: 600;
          border-left: 3px solid var(--accent-blue);
        }
        .sidebar-link.disabled {
          opacity: 0.5;
          pointer-events: none;
        }

        .sidebar-icon {
          font-size: 1rem;
          width: 20px;
          text-align: center;
          flex-shrink: 0;
        }

        .sidebar-badge {
          margin-left: auto;
          background: var(--accent-blue);
          color: white;
          font-size: 0.625rem;
          font-weight: 700;
          padding: 0.125rem 0.5rem;
          border-radius: 99px;
          min-width: 20px;
          text-align: center;
        }

        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          padding: 1rem 1.25rem;
          border-top: 1px solid var(--border-color);
          margin-top: auto;
        }

        .sidebar-user-info {
          flex: 1;
          min-width: 0;
        }

        .sidebar-user-name {
          font-size: var(--font-sm);
          font-weight: 600;
          color: var(--text-white);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-user-role {
          font-size: var(--font-xs);
          color: var(--accent-green);
          text-transform: capitalize;
        }

        .sidebar-logout {
          background: none;
          border: none;
          font-size: 1rem;
          cursor: pointer;
          padding: 0.25rem;
          opacity: 0.5;
          transition: opacity var(--transition-fast);
        }
        .sidebar-logout:hover {
          opacity: 1;
        }
      `}</style>
    </aside>
  );
}
