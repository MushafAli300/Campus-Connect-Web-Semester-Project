import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Avatar, Empty, PageHeader, Stars, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import { DEPARTMENTS } from '../data/constants';
import { teacherRating } from '../services/helpers';
import { timeAgo } from '../utils';

const ratingOptions = ['5', '4', '3', '2', '1'];

export default function Teachers() {
  const { id } = useParams();
  const { db, user, add, remove, report, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [showReview, setShowReview] = useState(false);

  // ---------- Teacher profile page ----------
  if (id) {
    const teacher = db.teachers.find(t => t.id === id);
    if (!teacher) return <div className="page"><Empty text="Teacher not found." /><Link to="/teachers" className="outline-btn back-link">← Back to teachers</Link></div>;
    const rating = teacherRating(db, id);
    const reviews = db.reviews.filter(r => r.teacherId === id);
    const alreadyReviewed = reviews.some(r => r.userId === user.id);

    const submitReview = (v) => {
      if (v.comment.trim().length < 10) return 'Please write at least 10 characters. Keep it respectful – no personal attacks.';
      add('reviews', { teacherId: id, course: v.course, userId: user.id, userName: user.name, teaching: Number(v.teaching), communication: Number(v.communication), organization: Number(v.organization), difficulty: Number(v.difficulty), comment: v.comment.trim() });
      showToast('Review submitted. Thank you!');
    };

    return (
      <div className="page">
        <Link to="/teachers" className="link-btn">← Back to teachers</Link>
        <div className="card teacher-header">
          <Avatar user={{ name: teacher.name }} large />
          <div className="item-details"><h2 className="page-title">{teacher.name}</h2><p className="page-subtitle">{teacher.designation} • {teacher.department}</p><p className="item-meta">Courses: {teacher.courses.join(', ')}</p></div>
          <div className="rating-summary">
            <Stars value={rating.overall} /><p className="item-meta">{rating.count} student review{rating.count === 1 ? '' : 's'}</p>
            <p className="item-meta">Teaching {rating.teaching.toFixed(1)} • Communication {rating.communication.toFixed(1)} • Organization {rating.organization.toFixed(1)} • Difficulty {rating.difficulty.toFixed(1)}</p>
          </div>
          <button className="primary-btn" disabled={alreadyReviewed} onClick={() => setShowReview(true)}>{alreadyReviewed ? 'Review submitted' : 'Write a Review'}</button>
        </div>
        <div className="card-list">
          {reviews.length === 0 && <Empty text="No reviews yet. Be the first to review!" />}
          {reviews.map(r => (
            <article key={r.id} className="card">
              <div className="review-top"><b>{r.course}</b><Stars value={(r.teaching + r.communication + r.organization) / 3} /></div>
              <p className="resource-description">{r.comment}</p>
              <p className="item-meta">Difficulty {r.difficulty}/5 • Student review • {timeAgo(r.createdAt)}</p>
              <div className="icon-row inline">
                <button onClick={() => report('review', r.id, `Review of ${teacher.name}`)}><i className="fa-solid fa-flag" /> Report</button>
                {r.userId === user.id && <button onClick={() => confirmAction('Delete your review?') && remove('reviews', r.id)}><i className="fa-solid fa-trash" /> Delete</button>}
              </div>
            </article>
          ))}
        </div>
        <p className="item-meta">Reviews are anonymous to other students. Personal attacks and identifying information are removed by admins.</p>
        {showReview && (
          <FormModal title={`Review ${teacher.name}`} submitLabel="Submit Review" onSubmit={submitReview} onClose={() => setShowReview(false)}
            fields={[
              { name: 'course', label: 'Course', type: 'select', options: teacher.courses },
              { name: 'teaching', label: 'Teaching quality (1–5)', type: 'select', options: ratingOptions },
              { name: 'communication', label: 'Communication (1–5)', type: 'select', options: ratingOptions },
              { name: 'organization', label: 'Course organization (1–5)', type: 'select', options: ratingOptions },
              { name: 'difficulty', label: 'Difficulty (1–5)', type: 'select', options: ratingOptions, default: '3' },
              { name: 'comment', label: 'Written review', type: 'textarea', required: true, placeholder: 'Share your honest, respectful feedback...' }
            ]} />
        )}
      </div>
    );
  }

  // ---------- Teacher list ----------
  const teachers = db.teachers.filter(t => (t.name + t.courses.join(' ')).toLowerCase().includes(search.toLowerCase()) && (!department || t.department === department));
  return (
    <div className="page">
      <PageHeader title="Teacher Reviews" subtitle="Search a teacher and read honest reviews from other students." />
      <div className="card toolbar">
        <input type="text" placeholder="Search teacher or course..." value={search} onChange={e => setSearch(e.target.value)} />
        <select value={department} onChange={e => setDepartment(e.target.value)}><option value="">All Departments</option>{DEPARTMENTS.map(d => <option key={d}>{d}</option>)}</select>
      </div>
      <div className="grid-cards">
        {teachers.length === 0 && <Empty text="No teachers found." />}
        {teachers.map(t => {
          const rating = teacherRating(db, t.id);
          return (
            <Link to={`/teachers/${t.id}`} key={t.id} className="card teacher-card">
              <Avatar user={{ name: t.name }} large />
              <div><h4 className="preview-title">{t.name}</h4><p className="preview-subtitle">{t.designation} • {t.department}</p><p className="preview-subtitle">{t.courses.join(' • ')}</p>
                <Stars value={rating.overall} /><span className="item-meta"> ({rating.count} reviews)</span></div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
