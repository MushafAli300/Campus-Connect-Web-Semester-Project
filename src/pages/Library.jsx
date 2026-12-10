import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, Tabs, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import { DEPARTMENTS, NOTE_TYPES, PAPER_TYPES, SEMESTERS, typeColor, typeIcon } from '../data/constants';
import { downloadResource } from '../services/helpers';
import { timeAgo } from '../utils';

// One page used for both "Notes & Resources" (kind="notes") and "Past Papers" (kind="papers").
export default function Library({ kind }) {
  const { db, user, add, patch, remove, report, showToast, notify } = useApp();
  const [params, setParams] = useSearchParams();
  const isPapers = kind === 'papers';
  const types = isPapers ? PAPER_TYPES : NOTE_TYPES;
  const [tab, setTab] = useState(params.get('tab') || 'all');
  const [showUpload, setShowUpload] = useState(params.get('upload') === '1');
  const [filters, setFilters] = useState({ search: '', department: '', semester: '', type: '' });
  const setFilter = (name, value) => setFilters(prev => ({ ...prev, [name]: value }));

  const items = db.resources.filter(r => r.kind === kind)
    .filter(r => tab === 'all' || (tab === 'mine' && r.uploaderId === user.id) || (tab === 'saved' && user.bookmarks.includes(r.id)))
    .filter(r => (r.title + r.course + r.description).toLowerCase().includes(filters.search.toLowerCase()))
    .filter(r => !filters.department || r.department === filters.department)
    .filter(r => !filters.semester || r.semester === filters.semester)
    .filter(r => !filters.type || r.type === filters.type);

  const closeUpload = () => { setShowUpload(false); if (params.get('upload')) setParams({}); };

  const upload = (v) => {
    const resource = add('resources', {
      kind, title: v.title.trim(), course: v.course.trim(), department: v.department, semester: v.semester, type: v.type,
      year: v.year, description: v.description.trim(), file: v.file, uploaderId: user.id, uploaderName: user.name, downloads: 0, helpfulBy: []
    });
    db.users.filter(u => u.role === 'student' && u.id !== user.id && u.settings?.notifyReplies !== false && u.department === v.department && u.semester === v.semester)
      .forEach(u => notify(u.id, isPapers ? 'New past paper' : 'New notes added', `${user.name} uploaded ${resource.title}.`, isPapers ? '/past-papers' : '/notes'));
    showToast(`${isPapers ? 'Paper' : 'Resource'} uploaded successfully.`);
  };

  const toggleBookmark = (id) => {
    const saved = user.bookmarks.includes(id);
    patch('users', user.id, { bookmarks: saved ? user.bookmarks.filter(b => b !== id) : [...user.bookmarks, id] });
    showToast(saved ? 'Removed from saved.' : 'Saved to your bookmarks.');
  };
  const markHelpful = (r) => patch('resources', r.id, { helpfulBy: r.helpfulBy.includes(user.id) ? r.helpfulBy.filter(i => i !== user.id) : [...r.helpfulBy, user.id] });
  const share = async (r) => {
    const text = `${r.title} – ${r.course} (CampusConnect)`;
    try { await navigator.clipboard.writeText(text); showToast('Details copied to clipboard.'); } catch { showToast(text); }
  };

  const fields = [
    { name: 'title', label: 'Title', required: true, placeholder: 'e.g. Database Systems – Notes' },
    { name: 'course', label: 'Course', required: true, placeholder: 'e.g. Database Systems' },
    { name: 'department', label: 'Department', type: 'select', options: DEPARTMENTS, default: user.department },
    { name: 'semester', label: 'Semester', type: 'select', options: SEMESTERS, default: user.semester },
    { name: 'type', label: isPapers ? 'Exam type' : 'Resource type', type: 'select', options: types },
    ...(isPapers ? [{ name: 'year', label: 'Year', type: 'number', required: true, default: String(new Date().getFullYear()) }] : []),
    { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'file', label: 'File (PDF, DOC, PPT, image... max 2 MB)', type: 'file', required: true }
  ];

  return (
    <div className="page">
      <PageHeader title={isPapers ? 'Past Papers' : 'Notes & Study Resources'} subtitle={isPapers ? 'Midterm, final and quiz papers shared by students.' : 'Notes, slides, books, quizzes and more.'}>
        <button className="primary-btn" onClick={() => setShowUpload(true)}><i className="fa-solid fa-upload" /> Upload</button>
      </PageHeader>
      <Tabs tabs={[['all', 'All'], ['saved', 'Saved'], ['mine', 'My Uploads']]} active={tab} onChange={setTab} />
      <div className="card toolbar">
        <input type="text" placeholder="Search by title or course..." value={filters.search} onChange={e => setFilter('search', e.target.value)} />
        <select value={filters.department} onChange={e => setFilter('department', e.target.value)}><option value="">All Departments</option>{DEPARTMENTS.map(d => <option key={d}>{d}</option>)}</select>
        <select value={filters.semester} onChange={e => setFilter('semester', e.target.value)}><option value="">All Semesters</option>{SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}</select>
        <select value={filters.type} onChange={e => setFilter('type', e.target.value)}><option value="">All Types</option>{types.map(t => <option key={t}>{t}</option>)}</select>
      </div>

      <div className="card-list">
        {items.length === 0 && <Empty text="No resources found. Try different filters or upload something." />}
        {items.map(r => (
          <article key={r.id} className="card resource-card">
            <div className={`file-icon big ${typeColor(r.type)}`}><i className={`fa-solid ${typeIcon[r.type] || 'fa-file-lines'}`} /></div>
            <div className="item-details">
              <h4 className="resource-title">{r.title}</h4>
              <p className="item-meta">{r.course} • {r.department} • Semester {r.semester}{r.year ? ` • ${r.year}` : ''}</p>
              <p className="resource-description">{r.description}</p>
              <p className="item-meta"><span className={`tag ${typeColor(r.type)}`}>{r.type}</span> By {r.uploaderName} • {timeAgo(r.createdAt)} • {r.downloads || 0} downloads • {r.helpfulBy.length} found helpful</p>
            </div>
            <div className="resource-actions">
              <button className="primary-btn" onClick={() => { downloadResource(r, patch); showToast('Download started.'); }}><i className="fa-solid fa-download" /> Download</button>
              <div className="icon-row">
                <button title="Save" className={user.bookmarks.includes(r.id) ? 'on' : ''} onClick={() => toggleBookmark(r.id)}><i className="fa-solid fa-bookmark" /></button>
                <button title="Helpful" className={r.helpfulBy.includes(user.id) ? 'on' : ''} onClick={() => markHelpful(r)}><i className="fa-solid fa-thumbs-up" /></button>
                <button title="Share" onClick={() => share(r)}><i className="fa-solid fa-share-nodes" /></button>
                <button title="Report" onClick={() => report('resource', r.id, r.title)}><i className="fa-solid fa-flag" /></button>
                {r.uploaderId === user.id && <button title="Delete" onClick={() => confirmAction('Delete this upload?') && remove('resources', r.id)}><i className="fa-solid fa-trash" /></button>}
              </div>
            </div>
          </article>
        ))}
      </div>
      {showUpload && <FormModal title={isPapers ? 'Upload Past Paper' : 'Upload Resource'} fields={fields} submitLabel="Upload" onSubmit={upload} onClose={closeUpload} />}
    </div>
  );
}
