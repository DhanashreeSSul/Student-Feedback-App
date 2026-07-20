import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Courses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [submittedCourses, setSubmittedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    name: '', code: '', description: '', department: '',
    semester: 'Fall', year: new Date().getFullYear(), credits: 3
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [courseRes, fbRes] = await Promise.all([
        axios.get('/courses'),
        user.role === 'student' ? axios.get('/feedback') : Promise.resolve({ data: { feedbacks: [] } })
      ]);
      setCourses(courseRes.data.courses || []);
      setSubmittedCourses((fbRes.data.feedbacks || []).map(f => f.course?._id));
    } catch (err) {
      setError('Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await axios.post('/courses', form);
      setSuccess('Course created successfully!');
      setShowForm(false);
      setForm({ name: '', code: '', description: '', department: '', semester: 'Fall', year: new Date().getFullYear(), credits: 3 });
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course.');
    }
  };

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Courses</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
            {user.role === 'student' ? 'Browse and submit feedback for your courses.' : 'Manage and review courses.'}
          </p>
        </div>
        {(user.role === 'admin' || user.role === 'teacher') && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ New Course'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Create Course Form */}
      {showForm && (
        <div className="card card-elevated fade-up" style={{ marginBottom: 28 }}>
          <h3 style={{ marginBottom: 20 }}>Create New Course</h3>
          <form onSubmit={handleCreate}>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Course Name</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Data Structures" required />
              </div>
              <div className="form-group">
                <label className="form-label">Course Code</label>
                <input className="form-input" name="code" value={form.code} onChange={handleChange} placeholder="e.g. CS301" required />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-input" name="department" value={form.department} onChange={handleChange} placeholder="e.g. Computer Science" />
              </div>
              <div className="form-group">
                <label className="form-label">Credits</label>
                <input className="form-input" type="number" name="credits" value={form.credits} onChange={handleChange} min={1} max={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Semester</label>
                <select className="form-select" name="semester" value={form.semester} onChange={handleChange}>
                  {['Spring','Summer','Fall','Winter'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <input className="form-input" type="number" name="year" value={form.year} onChange={handleChange} min={2020} max={2030} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Brief course description..." />
            </div>
            <button type="submit" className="btn btn-primary">Create Course</button>
          </form>
        </div>
      )}

      {/* Course Grid */}
      {courses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48 }}>📚</div>
          <p style={{ marginTop: 12 }}>No courses available yet.</p>
        </div>
      ) : (
        <div className="grid-3">
          {courses.map(course => {
            const alreadySubmitted = submittedCourses.includes(course._id);
            return (
              <div key={course._id} className="card card-elevated fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="badge badge-blue">{course.code}</span>
                  <span className="badge badge-gold">{course.semester} {course.year}</span>
                </div>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{course.name}</h3>
                {course.description && (
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{course.description}</p>
                )}
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span>👨‍🏫 {course.teacher?.name}</span>
                  {course.department && <span>🏛 {course.department}</span>}
                  <span>📖 {course.credits} Credits</span>
                </div>
                {user.role === 'student' && (
                  <div style={{ marginTop: 'auto' }}>
                    {alreadySubmitted ? (
                      <span className="badge badge-green" style={{ padding: '8px 14px' }}>✓ Feedback Submitted</span>
                    ) : (
                      <Link to={`/feedback/submit/${course._id}`} className="btn btn-primary btn-sm">
                        Submit Feedback
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Courses;
