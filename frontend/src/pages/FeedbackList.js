import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const StarDisplay = ({ rating }) => (
  <span className="stars">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`star ${i <= Math.round(rating) ? 'filled' : 'empty'}`} style={{ fontSize: 14 }}>★</span>
    ))}
    <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>{Number(rating).toFixed(1)}</span>
  </span>
);

const RatingBar = ({ label, value }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: 12, color: 'var(--accent-light)' }}>{value.toFixed(1)}</span>
    </div>
    <div style={{ height: 6, background: 'var(--border)', borderRadius: 3 }}>
      <div style={{ height: '100%', width: `${(value / 5) * 100}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.6s ease' }} />
    </div>
  </div>
);

const FeedbackList = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [feedbacks, setFeedbacks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [courseStats, setCourseStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(location.state?.success);

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    if (selectedCourse) fetchCourseStats(selectedCourse);
    else setCourseStats(null);
  }, [selectedCourse]);

  const fetchAll = async () => {
    try {
      const [fbRes, courseRes] = await Promise.all([
        axios.get('/feedback'),
        axios.get('/courses')
      ]);
      setFeedbacks(fbRes.data.feedbacks || []);
      setCourses(courseRes.data.courses || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseStats = async (courseId) => {
    try {
      const res = await axios.get(`/feedback/course/${courseId}`);
      setCourseStats(res.data);
    } catch (err) { console.error(err); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`/feedback/${id}`, { status });
      setFeedbacks(prev => prev.map(f => f._id === id ? { ...f, status } : f));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feedback?')) return;
    try {
      await axios.delete(`/feedback/${id}`);
      setFeedbacks(prev => prev.filter(f => f._id !== id));
    } catch (err) { console.error(err); }
  };

  const filtered = selectedCourse ? feedbacks.filter(f => f.course?._id === selectedCourse) : feedbacks;

  if (loading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Feedback</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          {user.role === 'student' ? 'Your submitted feedback history.' : 'Student feedback for your courses.'}
        </p>
      </div>

      {success && <div className="alert alert-success">✓ Feedback submitted successfully!</div>}

      {/* Filter by course */}
      <div className="card" style={{ marginBottom: 24, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label className="form-label">Filter by Course</label>
          <select className="form-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
            <option value="">All Courses</option>
            {courses.map(c => <option key={c._id} value={c._id}>{c.code} — {c.name}</option>)}
          </select>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 20 }}>
          {filtered.length} feedback{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Course stats panel */}
      {courseStats && courseStats.feedbacks.length > 0 && (
        <div className="card card-elevated fade-up" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Course Statistics</h3>
          <div className="grid-2">
            <div>
              <RatingBar label="Teaching Quality" value={courseStats.averages.teachingQuality} />
              <RatingBar label="Course Content" value={courseStats.averages.courseContent} />
              <RatingBar label="Course Difficulty" value={courseStats.averages.courseDifficulty} />
            </div>
            <div>
              <RatingBar label="Resources Provided" value={courseStats.averages.resourcesProvided} />
              <RatingBar label="Overall Satisfaction" value={courseStats.averages.overallSatisfaction} />
            </div>
          </div>
        </div>
      )}

      {/* Feedback cards */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48 }}>📭</div>
          <p style={{ marginTop: 12 }}>No feedback found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map(fb => (
            <div key={fb._id} className="card card-elevated fade-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-blue">{fb.course?.code}</span>
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{fb.course?.name}</span>
                    {fb.isAnonymous && <span className="badge badge-yellow">Anonymous</span>}
                  </div>
                  {user.role !== 'student' && (
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      👤 {fb.student?.name} {fb.student?.studentId ? `(${fb.student.studentId})` : ''}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <StarDisplay rating={fb.overallRating} />
                  <span className={`badge ${fb.status === 'reviewed' ? 'badge-green' : fb.status === 'flagged' ? 'badge-red' : 'badge-yellow'}`}>
                    {fb.status}
                  </span>
                </div>
              </div>

              {/* Rating breakdown */}
              <div className="grid-2" style={{ gap: 8, marginBottom: 12 }}>
                {[
                  ['Teaching Quality', fb.ratings.teachingQuality],
                  ['Course Content', fb.ratings.courseContent],
                  ['Difficulty', fb.ratings.courseDifficulty],
                  ['Resources', fb.ratings.resourcesProvided],
                ].map(([label, val]) => (
                  <div key={label} style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{label}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{'★'.repeat(val)}{'☆'.repeat(5 - val)}</span>
                  </div>
                ))}
              </div>

              {fb.comment && (
                <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '12px 14px', fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12, borderLeft: '3px solid var(--accent)' }}>
                  "{fb.comment}"
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {new Date(fb.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>

                {user.role === 'admin' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      className="form-select btn-sm"
                      value={fb.status}
                      onChange={e => handleStatusChange(fb._id, e.target.value)}
                      style={{ padding: '4px 10px', fontSize: 13 }}
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="flagged">Flagged</option>
                    </select>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(fb._id)}>Delete</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackList;
