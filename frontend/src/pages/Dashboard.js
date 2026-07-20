import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const StatCard = ({ icon, value, label, color }) => (
  <div className="stat-card fade-up">
    <div className="stat-icon">{icon}</div>
    <div className="stat-value" style={{ color }}>{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const StarDisplay = ({ rating }) => (
  <span className="stars">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`star ${i <= Math.round(rating) ? 'filled' : 'empty'}`}>★</span>
    ))}
    <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 4 }}>{Number(rating).toFixed(1)}</span>
  </span>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fbRes, courseRes] = await Promise.all([
          axios.get('/feedback'),
          axios.get('/courses')
        ]);
        setFeedbacks(fbRes.data.feedbacks || []);
        setCourses(courseRes.data.courses || []);

        if (user.role === 'admin') {
          const adminRes = await axios.get('/admin/stats');
          setData(adminRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  // Build radar data for student's own feedback
  const radarData = feedbacks.length > 0 ? [
    { subject: 'Teaching', A: feedbacks.reduce((s,f) => s + f.ratings.teachingQuality, 0) / feedbacks.length },
    { subject: 'Content', A: feedbacks.reduce((s,f) => s + f.ratings.courseContent, 0) / feedbacks.length },
    { subject: 'Difficulty', A: feedbacks.reduce((s,f) => s + f.ratings.courseDifficulty, 0) / feedbacks.length },
    { subject: 'Resources', A: feedbacks.reduce((s,f) => s + f.ratings.resourcesProvided, 0) / feedbacks.length },
    { subject: 'Overall', A: feedbacks.reduce((s,f) => s + f.ratings.overallSatisfaction, 0) / feedbacks.length },
  ] : [];

  const barData = courses.slice(0, 6).map(c => ({
    name: c.code,
    feedbacks: feedbacks.filter(f => f.course?._id === c._id).length
  }));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Welcome back, {user.name} ✦</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {user.role === 'student' && 'Track your submitted feedback and explore courses.'}
          {user.role === 'teacher' && 'Review student feedback for your courses.'}
          {user.role === 'admin' && 'System overview and analytics.'}
        </p>
      </div>

      {/* Admin stats */}
      {user.role === 'admin' && data && (
        <>
          <div className="grid-4" style={{ marginBottom: 32 }}>
            <StatCard icon="👥" value={data.stats.totalUsers} label="Total Users" color="var(--accent-light)" />
            <StatCard icon="📚" value={data.stats.totalCourses} label="Active Courses" color="var(--gold)" />
            <StatCard icon="📝" value={data.stats.totalFeedback} label="Total Feedback" color="var(--success)" />
            <StatCard icon="⭐" value={data.stats.avgRating} label="Avg Rating" color="var(--warning)" />
          </div>
          <div className="grid-2" style={{ marginBottom: 32 }}>
            <StatCard icon="🎓" value={data.stats.studentCount} label="Students" color="var(--accent-light)" />
            <StatCard icon="🏫" value={data.stats.pendingFeedback} label="Pending Review" color="var(--danger)" />
          </div>
        </>
      )}

      {/* Student/Teacher stats */}
      {user.role !== 'admin' && (
        <div className="grid-3" style={{ marginBottom: 32 }}>
          <StatCard icon="📋" value={feedbacks.length} label="Feedback Submitted" color="var(--accent-light)" />
          <StatCard icon="📚" value={courses.length} label="Available Courses" color="var(--gold)" />
          <StatCard icon="⭐" value={
            feedbacks.length > 0
              ? (feedbacks.reduce((s,f) => s + f.overallRating, 0) / feedbacks.length).toFixed(1)
              : 'N/A'
          } label="Avg Rating Given" color="var(--success)" />
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 32 }}>
        {/* Radar chart */}
        {radarData.length > 0 && (
          <div className="card card-elevated">
            <h3 style={{ marginBottom: 20, fontSize: '1.1rem' }}>Rating Breakdown</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Radar name="Rating" dataKey="A" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Bar chart */}
        {barData.some(d => d.feedbacks > 0) && (
          <div className="card card-elevated">
            <h3 style={{ marginBottom: 20, fontSize: '1.1rem' }}>Feedback by Course</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="feedbacks" fill="var(--accent)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent feedback */}
      <div className="card card-elevated">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: '1.1rem' }}>Recent Feedback</h3>
          <Link to="/feedback" className="btn btn-outline btn-sm">View All</Link>
        </div>
        {feedbacks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <p>No feedback yet.</p>
            {user.role === 'student' && (
              <Link to="/courses" className="btn btn-primary btn-sm" style={{ marginTop: 16 }}>Browse Courses</Link>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  {user.role !== 'student' && <th>Student</th>}
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.slice(0, 5).map(fb => (
                  <tr key={fb._id}>
                    <td>
                      <strong style={{ color: 'var(--text-primary)' }}>{fb.course?.code}</strong>
                      <br /><span style={{ fontSize: 12 }}>{fb.course?.name}</span>
                    </td>
                    {user.role !== 'student' && <td>{fb.student?.name}</td>}
                    <td><StarDisplay rating={fb.overallRating} /></td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {fb.comment || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td>
                      <span className={`badge ${fb.status === 'reviewed' ? 'badge-green' : fb.status === 'flagged' ? 'badge-red' : 'badge-yellow'}`}>
                        {fb.status}
                      </span>
                    </td>
                    <td>{new Date(fb.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
