import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/team.css';

const AVATAR_COLORS = ['#4f6ef7', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4'];
const PERMISSIONS = [
  { name: 'Create Tasks', admin: true, manager: true, member: false },
  { name: 'Delete Tasks', admin: true, manager: false, member: false },
  { name: 'Manage Team', admin: true, manager: false, member: false },
  { name: 'Edit Settings', admin: true, manager: false, member: false },
];

export default function Team() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [stats, setStats] = useState({ admins: 0, managers: 0, members: 0, organizationName: '' });
  const [search, setSearch] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ firstName: '', lastName: '', email: '', role: 'MEMBER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [membersRes, statsRes] = await Promise.all([
        api.getTeamMembers({ limit: 50, search }),
        api.getTeamStats(),
      ]);
      setMembers(membersRes.data || []);
      setStats(statsRes.data || {});
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadData, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleInvite = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.inviteMember(inviteForm);
      setShowInvite(false);
      setInviteForm({ firstName: '', lastName: '', email: '', role: 'MEMBER' });
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (memberId, role) => {
    try {
      await api.updateMemberRole(memberId, role);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStatusToggle = async (member) => {
    const newStatus = member.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.updateMemberStatus(member.id, newStatus);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Team & Roles</h1>
            <p className="page-subtitle">Manage organization members and their access levels</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowInvite(true)} id="invite-btn">
              👤 Invite Member
            </button>
          )}
        </div>

        {/* Role Cards */}
        <div className="role-cards-grid">
          <div className="role-card animate-fade-in">
            <span className="role-card-badge green">Full Access</span>
            <div className="role-card-icon red">👑</div>
            <div className="role-card-count">{stats.admins}</div>
            <div className="role-card-label">Admins</div>
          </div>
          <div className="role-card animate-fade-in" style={{ animationDelay: '50ms' }}>
            <span className="role-card-badge purple">Limited</span>
            <div className="role-card-icon purple">🎯</div>
            <div className="role-card-count">{stats.managers}</div>
            <div className="role-card-label">Managers</div>
          </div>
          <div className="role-card animate-fade-in" style={{ animationDelay: '100ms' }}>
            <span className="role-card-badge orange">View Only</span>
            <div className="role-card-icon orange">👤</div>
            <div className="role-card-count">{stats.members}</div>
            <div className="role-card-label">Members</div>
          </div>
          <div className="role-card animate-fade-in" style={{ animationDelay: '150ms' }}>
            <div className="role-card-icon blue">🏢</div>
            <div className="role-card-count" style={{ fontSize: 'var(--font-xl)' }}>{stats.organizationName || 'Org'}</div>
            <div className="role-card-label">Organization</div>
          </div>
        </div>

        {/* Grid: Members + Permissions */}
        <div className="team-grid">
          {/* Members Table */}
          <div className="team-members-card">
            <div className="team-card-header">
              <h3 className="team-card-title">Team Members</h3>
              <div className="team-search">
                <span className="icon">🔍</span>
                <input type="text" placeholder="Search member" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id} className="animate-fade-in">
                      <td>
                        <div className="member-info">
                          <div className="avatar" style={{ background: AVATAR_COLORS[member.firstName.charCodeAt(0) % AVATAR_COLORS.length] }}>
                            {member.firstName[0]}{member.lastName[0]}
                          </div>
                          <div>
                            <div className="member-name">{member.firstName} {member.lastName}</div>
                            <div className="member-email">{member.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {isAdmin && member.id !== user?.id ? (
                          <select
                            className="select-field"
                            value={member.role}
                            onChange={(e) => handleRoleChange(member.id, e.target.value)}
                            style={{ width: 'auto', padding: '0.25rem 1.75rem 0.25rem 0.5rem', fontSize: 'var(--font-xs)' }}
                          >
                            <option value="ADMIN">Admin</option>
                            <option value="MANAGER">Manager</option>
                            <option value="MEMBER">Member</option>
                          </select>
                        ) : (
                          <span className={`badge badge-${member.role.toLowerCase()}`}>{member.role}</span>
                        )}
                      </td>
                      <td>
                        <div className="status-indicator">
                          <div className={`status-dot ${member.status.toLowerCase()}`}></div>
                          <span className={`badge badge-${member.status.toLowerCase()}`}>{member.status}</span>
                        </div>
                      </td>
                      <td>
                        <div className="task-actions">
                          {isAdmin && member.id !== user?.id && (
                            <>
                              <button className="btn-icon" title="Edit role">✏️</button>
                              <button
                                className="btn-icon"
                                title={member.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                onClick={() => handleStatusToggle(member)}
                                style={{ color: member.status === 'ACTIVE' ? 'var(--accent-red)' : 'var(--accent-green)' }}
                              >
                                {member.status === 'ACTIVE' ? '🚫' : '✅'}
                              </button>
                            </>
                          )}
                          <button className="btn-icon" title="More">⋯</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Permission Matrix */}
          <div className="permission-card">
            <div className="permission-header">
              <h3 className="permission-title">Permission Matrix</h3>
              <span className="roles-count-badge">3 Roles</span>
            </div>
            <table className="permission-table">
              <thead>
                <tr>
                  <th>Permission</th>
                  <th>Admin</th>
                  <th>Mgr</th>
                  <th>Member</th>
                </tr>
              </thead>
              <tbody>
                {PERMISSIONS.map((perm) => (
                  <tr key={perm.name}>
                    <td>{perm.name}</td>
                    <td><span className={perm.admin ? 'perm-check' : 'perm-cross'}>{perm.admin ? '✓' : '✕'}</span></td>
                    <td><span className={perm.manager ? 'perm-check' : 'perm-cross'}>{perm.manager ? '✓' : '✕'}</span></td>
                    <td><span className={perm.member ? 'perm-check' : 'perm-cross'}>{perm.member ? '✓' : '✕'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invite Modal */}
        {showInvite && (
          <div className="modal-overlay" onClick={() => setShowInvite(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">Invite Member</h3>
                <button className="modal-close" onClick={() => setShowInvite(false)}>✕</button>
              </div>
              {error && <div className="auth-error" style={{ marginBottom: '1rem' }}>{error}</div>}
              <form onSubmit={handleInvite}>
                <div className="modal-body">
                  <div className="task-modal-grid">
                    <div className="input-group">
                      <label>First Name</label>
                      <input type="text" className="input-field" value={inviteForm.firstName} onChange={(e) => setInviteForm({ ...inviteForm, firstName: e.target.value })} required />
                    </div>
                    <div className="input-group">
                      <label>Last Name</label>
                      <input type="text" className="input-field" value={inviteForm.lastName} onChange={(e) => setInviteForm({ ...inviteForm, lastName: e.target.value })} required />
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Email</label>
                    <input type="email" className="input-field" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} required />
                  </div>
                  <div className="input-group">
                    <label>Role</label>
                    <select className="select-field" value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
                      <option value="MEMBER">Member</option>
                      <option value="MANAGER">Manager</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowInvite(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Inviting...' : 'Invite Member'}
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
