import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        axios.get('/admin/stats'),
        axios.get('/admin/users')
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      setError('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = async (id) => {
    try {
      const res = await axios.put(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: res.data.user.isActive } : u));
      setSuccess(`User ${res.data.user.isActive ? 'activated' : 'deactivated'}.`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to toggle user status.');
    }
  };

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  const roleBadge = { student: 'badge-blue', teacher: 'badge-green', admin: 'badge-gold' };

  const tabs = [
    { id: 'overview', label: '⬡ Overview' },
    { id: 'users', label: '👥 Users' },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin Panel</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Manage users, courses, and monitor system activity.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 28, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="btn btn-sm"
            style={{
              borderRadius: '8px 8px 0 0',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
              color: activeTab === tab.id ? 'var(--accent-light)' : 'var(--text-secondary)',
              background: 'transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && stats && (
        <div className="fade-up">
          <div className="grid-4" style={{ marginBottom: 28 }}>
            {[
              { icon: '👥', val: stats.totalUsers, label: 'Total Users', color: 'var(--accent-light)' },
              { icon: '🎓', val: stats.studentCount, label: 'Students', color: 'var(--gold)' },
              { icon: '📚', val: stats.totalCourses, label: 'Courses', color: 'var(--success)' },
              { icon: '📝', val: stats.totalFeedback, label: 'Total Feedback', color: 'var(--warning)' },
            ].map(item => (
              <div key={item.label} className="stat-card">
                <div className="stat-icon">{item.icon}</div>
                <div className="stat-value" style={{ color: item.color }}>{item.val}</div>
                <div className="stat-label">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="grid-2">
            <div className="card card-elevated">
              <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>System Summary</h3>
              {[
                ['Total Users', stats.totalUsers],
                ['Students', stats.studentCount],
                ['Teachers', stats.teacherCount],
                ['Active Courses', stats.totalCourses],
                ['Total Feedback', stats.totalFeedback],
                ['Pending Review', stats.pendingFeedback],
                ['Avg Rating', `${stats.avgRating} / 5.0`],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{val}</span>
                </div>
              ))}
            </div>

            <div className="card card-elevated">
              <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button onClick={() => setActiveTab('users')} className="btn btn-outline btn-full">
                  👥 Manage Users
                </button>
                <button onClick={fetchData} className="btn btn-outline btn-full">
                  🔄 Refresh Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="fade-up">
          <div className="card card-elevated">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: '1rem' }}>All Users ({users.length})</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Student ID</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 30, height: 30, borderRadius: '50%',
                            background: 'linear-gradient(135deg, var(--accent), var(--gold))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 12, color: '#fff', flexShrink: 0
                          }}>{u.name[0]}</div>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{u.name}</span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td><span className={`badge ${roleBadge[u.role]}`}>{u.role}</span></td>
                      <td>{u.department || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                      <td>{u.studentId || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        {u.role !== 'admin' && (
                          <button
                            className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-outline'}`}
                            onClick={() => toggleUser(u._id)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
