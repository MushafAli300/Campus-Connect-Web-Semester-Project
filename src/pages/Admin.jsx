import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import { ANNOUNCEMENT_CATEGORIES, DEMO_STUDENT_PASSWORD, DEPARTMENTS, EVENT_CATEGORIES, OPPORTUNITY_TYPES } from '../data/constants';
import { formatDate, formatPrice, timeAgo } from '../utils';

// Simple table used by every admin tab.
function DataTable({ columns, rows, actions }) {
  if (!rows.length) return <Empty text="Nothing to show." />;
  return (
    <div className="table-wrapper card">
      <table className="data-table">
        <thead><tr>{columns.map(c => <th key={c[0]}>{c[0]}</th>)}<th>Actions</th></tr></thead>
        <tbody>{rows.map(row => (
          <tr key={row.id}>{columns.map(c => <td key={c[0]}>{c[1](row)}</td>)}<td className="table-actions">{actions(row)}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export default function Admin() {
  const { tab = 'overview' } = useParams();
  const { db, add, patch, remove, notifyAllStudents, showToast } = useApp();
  const [form, setForm] = useState(null);       // which "add" popup is open
  const students = db.users.filter(u => u.role === 'student');
  const [search, setSearch] = useState('');

  const del = (collection, id, label = 'item') => (
    <button className="delete-listing-btn" onClick={() => confirmAction(`Delete this ${label}?`) && remove(collection, id)}>Delete</button>
  );
  const nameOf = (id) => db.users.find(u => u.id === id)?.name || 'Unknown';
  const teacherName = (id) => db.teachers.find(t => t.id === id)?.name || 'Unknown';

  const overview = [
    ['Students', students.length, 'fa-users', 'color-blue', 'students'], ['Resources', db.resources.length, 'fa-file-lines', 'color-green', 'resources'],
    ['Teacher Profiles', db.teachers.length, 'fa-user-graduate', 'color-purple', 'teachers'], ['Reviews', db.reviews.length, 'fa-star', 'color-orange', 'teachers'],
    ['Lost & Found', db.lostFound.length, 'fa-magnifying-glass', 'color-red', 'lost-found'], ['Forum Posts', db.questions.length, 'fa-comments', 'color-blue', 'forum'],
    ['Marketplace Listings', db.listings.length, 'fa-store', 'color-green', 'marketplace'], ['Open Reports', db.reports.length, 'fa-flag', 'color-red', 'reports']
  ];

  const removeReported = (report) => {
    const map = { resource: 'resources', review: 'reviews', listing: 'listings', lostFound: 'lostFound', forum: 'questions' };
    if (!confirmAction('Remove the reported content?')) return;
    remove(map[report.type], report.targetId);
    db.reports.filter(r => r.targetId === report.targetId).forEach(r => remove('reports', r.id));
    showToast('Content removed.');
  };

  const addForms = {
    announcements: { title: 'New Announcement', fields: [{ name: 'title', label: 'Title', required: true }, { name: 'category', label: 'Category', type: 'select', options: ANNOUNCEMENT_CATEGORIES }, { name: 'text', label: 'Details', type: 'textarea', required: true }],
      save: (v) => { add('announcements', { title: v.title, category: v.category, text: v.text }); notifyAllStudents('New announcement', v.title, '/announcements'); } },
    events: { title: 'New Event', fields: [{ name: 'title', label: 'Title', required: true }, { name: 'category', label: 'Category', type: 'select', options: EVENT_CATEGORIES }, { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'time', label: 'Time', required: true, placeholder: '10:00 AM – 12:00 PM' }, { name: 'place', label: 'Place', required: true }],
      save: (v) => { add('events', { ...v, registered: [] }); notifyAllStudents('New event', v.title, '/events'); } },
    opportunities: { title: 'New Opportunity', fields: [{ name: 'type', label: 'Type', type: 'select', options: OPPORTUNITY_TYPES }, { name: 'title', label: 'Title', required: true }, { name: 'organization', label: 'Organization', required: true }, { name: 'deadline', label: 'Deadline', type: 'date', required: true }, { name: 'eligibility', label: 'Eligibility' }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'link', label: 'Application link', placeholder: 'https://...' }],
      save: (v) => add('opportunities', { ...v, link: v.link || '#' }) },
    teachers: { title: 'Add Teacher', fields: [{ name: 'name', label: 'Name', required: true }, { name: 'department', label: 'Department', type: 'select', options: DEPARTMENTS }, { name: 'designation', label: 'Designation', required: true }, { name: 'courses', label: 'Courses (comma separated)', required: true }],
      save: (v) => add('teachers', { name: v.name, department: v.department, designation: v.designation, courses: v.courses.split(',').map(c => c.trim()).filter(Boolean) }) }
  };

  const content = {
    overview: (
      <>
        <div className="stats-grid admin-stats">{overview.map(([label, number, icon, color, to]) => (
          <Link key={label} to={`/admin/${to}`} className="card stat-card"><div className={`stat-icon ${color}`}><i className={`fa-solid ${icon}`} /></div><div><p className="stat-label">{label}</p><strong className="stat-number">{number}</strong></div></Link>
        ))}</div>
        <h4 className="answers-heading">Latest reports</h4>
        {db.reports.slice(0, 5).map(r => <div key={r.id} className="card notification-row"><div className="item-details"><span className="item-title">{r.title}</span><span className="item-meta">{r.type} • reported by {r.reporterName} • {timeAgo(r.createdAt)}</span></div><Link to="/admin/reports" className="outline-btn small-btn">Review</Link></div>)}
        {!db.reports.length && <Empty text="No open reports." />}
      </>
    ),
    students: (
      <>
        <div className="card toolbar"><input type="text" placeholder="Search students by name or email..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <DataTable rows={students.filter(s => (s.name + s.email).toLowerCase().includes(search.toLowerCase()))}
          columns={[['Name', r => r.name], ['Email', r => r.email], ['Program', r => `${r.program} – Sem ${r.semester}`], ['Status', r => <span className={`tag ${r.suspended ? 'tag-red' : 'tag-green'}`}>{r.suspended ? 'Suspended' : 'Active'}</span>]]}
          actions={r => (<>
            <button className="mark-sold-btn" onClick={() => patch('users', r.id, { suspended: !r.suspended })}>{r.suspended ? 'Activate' : 'Suspend'}</button>
            <button className="outline-btn small-btn" onClick={() => { patch('users', r.id, { password: DEMO_STUDENT_PASSWORD }); showToast(`Password reset to "${DEMO_STUDENT_PASSWORD}".`); }}>Reset password</button>
            {del('users', r.id, 'student account')}
          </>)} />
      </>
    ),
    resources: <DataTable rows={db.resources} columns={[['Title', r => r.title], ['Kind', r => r.kind === 'papers' ? 'Past paper' : r.type], ['Course', r => r.course], ['Uploader', r => r.uploaderName], ['Date', r => formatDate(r.createdAt)]]} actions={r => del('resources', r.id, 'resource')} />,
    teachers: (
      <>
        <h4 className="answers-heading">Teacher directory</h4>
        <DataTable rows={db.teachers} columns={[['Name', r => r.name], ['Department', r => r.department], ['Designation', r => r.designation], ['Courses', r => r.courses.join(', ')]]} actions={r => del('teachers', r.id, 'teacher')} />
        <h4 className="answers-heading">Reviews (moderation)</h4>
        <DataTable rows={db.reviews} columns={[['Teacher', r => teacherName(r.teacherId)], ['Course', r => r.course], ['Review', r => r.comment], ['By', r => r.userName]]} actions={r => del('reviews', r.id, 'review')} />
      </>
    ),
    marketplace: <DataTable rows={db.listings} columns={[['Item', r => r.title], ['Category', r => r.category], ['Price', r => formatPrice(r.price)], ['Seller', r => r.sellerName], ['Status', r => r.sold ? 'Sold' : 'Available']]} actions={r => del('listings', r.id, 'listing')} />,
    'lost-found': <DataTable rows={db.lostFound} columns={[['Type', r => r.type], ['Item', r => r.item], ['Location', r => r.location], ['Posted by', r => r.userName], ['Status', r => r.resolved ? 'Resolved' : 'Open']]} actions={r => del('lostFound', r.id, 'post')} />,
    forum: <DataTable rows={db.questions} columns={[['Question', r => r.title], ['Course', r => r.course], ['By', r => r.authorName], ['Answers', r => r.answers.length]]} actions={r => del('questions', r.id, 'question')} />,
    announcements: <DataTable rows={db.announcements} columns={[['Title', r => r.title], ['Category', r => r.category], ['Date', r => formatDate(r.createdAt)]]} actions={r => del('announcements', r.id, 'announcement')} />,
    events: <DataTable rows={db.events} columns={[['Title', r => r.title], ['Category', r => r.category], ['Date', r => formatDate(r.date)], ['Place', r => r.place], ['Registered', r => r.registered.length]]} actions={r => del('events', r.id, 'event')} />,
    opportunities: <DataTable rows={db.opportunities} columns={[['Title', r => r.title], ['Type', r => r.type], ['Organization', r => r.organization], ['Deadline', r => formatDate(r.deadline)]]} actions={r => del('opportunities', r.id, 'opportunity')} />,
    reports: <DataTable rows={db.reports} columns={[['Content', r => r.title], ['Type', r => r.type], ['Reported by', r => r.reporterName], ['When', r => timeAgo(r.createdAt)]]}
      actions={r => (<><button className="delete-listing-btn" onClick={() => removeReported(r)}>Remove content</button><button className="outline-btn small-btn" onClick={() => remove('reports', r.id)}>Dismiss</button></>)} />
  }[tab];

  const titles = { overview: 'Admin Overview', students: 'Student Management', resources: 'Resource Moderation', teachers: 'Teachers & Reviews', marketplace: 'Marketplace Moderation', 'lost-found': 'Lost & Found Moderation', forum: 'Forum Moderation', announcements: 'Announcement Management', events: 'Event Management', opportunities: 'Opportunity Management', reports: 'Reports' };
  const addConfig = addForms[tab];

  return (
    <div className="page">
      <PageHeader title={titles[tab] || 'Admin'} subtitle="Manage CampusConnect content and users.">
        {addConfig && <button className="primary-btn" onClick={() => setForm(tab)}><i className="fa-solid fa-plus" /> Add New</button>}
      </PageHeader>
      {content || <Empty text="Page not found." />}
      {form && addForms[form] && <FormModal title={addForms[form].title} fields={addForms[form].fields} submitLabel="Save" onClose={() => setForm(null)} onSubmit={(v) => { addForms[form].save(v); showToast('Saved.'); }} />}
    </div>
  );
}
