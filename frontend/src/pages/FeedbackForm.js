import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const categories = [
  { key: 'teachingQuality', label: 'Teaching Quality', desc: 'How effective was the instructor in explaining concepts?' },
  { key: 'courseContent', label: 'Course Content', desc: 'Was the curriculum relevant and well-structured?' },
  { key: 'courseDifficulty', label: 'Course Difficulty', desc: 'How appropriate was the difficulty level?' },
  { key: 'resourcesProvided', label: 'Resources & Materials', desc: 'Were study materials and resources adequate?' },
  { key: 'overallSatisfaction', label: 'Overall Satisfaction', desc: 'Your general satisfaction with this course.' },
];

const StarRating = ({ value, onChange, label, desc }) => (
  <div className="card" style={{ marginBottom: 16 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
      <div>
        <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{desc}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="stars">
          {[1, 2, 3, 4, 5].map(i => (
            <span
              key={i}
              className={`star ${i <= value ? 'filled' : 'empty'}`}
              onClick={() => onChange(i)}
              style={{ fontSize: 28 }}
            >★</span>
          ))}
        </div>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)', minWidth: 20 }}>
          {value ? value : '—'}
        </span>
      </div>
    </div>
    {value > 0 && (
      <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent-light)' }}>
        {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][value]}
      </div>
    )}
  </div>
);

const FeedbackForm = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [ratings, setRatings] = useState({ teachingQuality: 0, courseContent: 0, courseDifficulty: 0, resourcesProvided: 0, overallSatisfaction: 0 });
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    axios.get(`/courses/${courseId}`)
      .then(res => setCourse(res.data.course))
      .catch(() => setError('Course not found.'))
      .finally(() => setPageLoading(false));
  }, [courseId]);

  const setRating = (key, val) => setRatings(prev => ({ ...prev, [key]: val }));

  const allRated = Object.values(ratings).every(r => r > 0);
  const avgRating = allRated
    ? (Object.values(ratings).reduce((a, b) => a + b, 0) / 5).toFixed(1)
    : null;

  const handleSubmit = async e => {
    e.preventDefault();
    if (!allRated) return setError('Please rate all categories before submitting.');
    setError(''); setLoading(true);
    try {
      await axios.post('/feedback', { course: courseId, ratings, comment, isAnonymous });
      navigate('/feedback', { state: { success: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return <div className="loader"><div className="spinner"></div></div>;

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <div className="page-header">
        <h1>Submit Feedback</h1>
        {course && (
          <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
            <span className="badge badge-blue">{course.code}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{course.name}</span>
            <span className="badge badge-gold">{course.semester} {course.year}</span>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, fontSize: '1rem', color: 'var(--text-secondary)', letterSpacing: 0.3 }}>
            RATE EACH CATEGORY
          </h3>
          {categories.map(cat => (
            <StarRating
              key={cat.key}
              label={cat.label}
              desc={cat.desc}
              value={ratings[cat.key]}
              onChange={val => setRating(cat.key, val)}
            />
          ))}
        </div>

        {avgRating && (
          <div className="card" style={{ marginBottom: 20, textAlign: 'center', background: 'var(--accent-glow)', borderColor: 'var(--accent)' }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Your Overall Rating</div>
            <div style={{ fontSize: 2.5 + 'rem', fontFamily: 'Playfair Display, serif', color: 'var(--accent-light)' }}>{avgRating}</div>
            <div className="stars" style={{ justifyContent: 'center', marginTop: 6 }}>
              {[1,2,3,4,5].map(i => <span key={i} className={`star ${i <= Math.round(avgRating) ? 'filled' : 'empty'}`}>★</span>)}
            </div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Comments (Optional)</label>
          <textarea
            className="form-textarea"
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Share your experience, suggestions, or any specific feedback about this course..."
            style={{ minHeight: 120 }}
            maxLength={1000}
          />
          <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>{comment.length}/1000</div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
            <div
              onClick={() => setIsAnonymous(!isAnonymous)}
              style={{
                width: 44, height: 24, borderRadius: 12, background: isAnonymous ? 'var(--accent)' : 'var(--border)',
                position: 'relative', transition: 'background 0.2s', flexShrink: 0
              }}
            >
              <div style={{
                position: 'absolute', top: 3, left: isAnonymous ? 23 : 3,
                width: 18, height: 18, borderRadius: '50%', background: '#fff',
                transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)'
              }} />
            </div>
            <div>
              <div style={{ fontWeight: 500 }}>Submit Anonymously</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Your name will be hidden from teachers. Admins can still see your identity.</div>
            </div>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/courses')}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading || !allRated} style={{ flex: 1 }}>
            {loading ? 'Submitting...' : '✦ Submit Feedback'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;
