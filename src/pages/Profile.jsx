import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Avatar, Empty, Tabs, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import { DEPARTMENTS, SEMESTERS } from '../data/constants';
import { compressImage, formatDate, formatPrice } from '../utils';

export default function Profile() {
  const { db, user, updateUser, remove, showToast } = useApp();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState('uploads');

  const uploads = db.resources.filter(r => r.uploaderId === user.id);
  const reviews = db.reviews.filter(r => r.userId === user.id);
  const listings = db.listings.filter(l => l.sellerId === user.id);
  const posts = db.lostFound.filter(l => l.userId === user.id);

  const changePhoto = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try { updateUser({ avatar: await compressImage(file, 300) }); showToast('Profile picture updated.'); }
    catch (e) { showToast(e.message, 'error'); }
  };
  const save = (v) => {
    if (!v.name.trim()) return 'Name cannot be empty.';
    updateUser({ name: v.name.trim(), regNo: v.regNo.trim(), department: v.department, program: v.program.trim(), semester: v.semester, phone: v.phone.trim(), bio: v.bio.trim() });
    showToast('Profile updated.');
  };

  const rows = {
    uploads: uploads.map(r => ({ id: r.id, title: r.title, meta: `${r.type} • ${r.downloads || 0} downloads`, del: () => remove('resources', r.id) })),
    reviews: reviews.map(r => ({ id: r.id, title: `${db.teachers.find(t => t.id === r.teacherId)?.name || 'Teacher'} – ${r.course}`, meta: r.comment, del: () => remove('reviews', r.id) })),
    listings: listings.map(l => ({ id: l.id, title: l.title, meta: `${formatPrice(l.price)} • ${l.sold ? 'Sold' : 'Available'}`, del: () => remove('listings', l.id) })),
    lost: posts.map(l => ({ id: l.id, title: `${l.type}: ${l.item}`, meta: `${l.location} • ${formatDate(l.date)}${l.resolved ? ' • Resolved' : ''}`, del: () => remove('lostFound', l.id) }))
  }[tab];

  return (
    <div className="page">
      <section className="card profile-card">
        <div className="avatar-wrapper">
          <Avatar user={user} large />
          <label className="avatar-edit" title="Upload profile picture"><i className="fa-solid fa-camera" /><input type="file" accept="image/*" hidden onChange={changePhoto} /></label>
        </div>
        <div className="item-details">
          <h2 className="page-title">{user.name}</h2>
          <p className="page-subtitle">{user.program} • {user.department} • Semester {user.semester}</p>
          <p className="item-meta">Reg. No: {user.regNo || '—'} • {user.email}{user.phone && ` • ${user.phone}`}</p>
          <p className="resource-description">{user.bio || 'No bio yet. Click Edit Profile to add one.'}</p>
        </div>
        <div className="resource-actions">
          <button className="primary-btn" onClick={() => setEditing(true)}><i className="fa-solid fa-pen" /> Edit Profile</button>
          <Link to="/settings" className="outline-btn small-btn center-btn">Change Password</Link>
          {user.avatar && <button className="outline-btn small-btn" onClick={() => updateUser({ avatar: '' })}>Remove photo</button>}
        </div>
      </section>
      <Tabs tabs={[['uploads', `Uploads (${uploads.length})`], ['reviews', `Reviews (${reviews.length})`], ['listings', `Marketplace (${listings.length})`], ['lost', `Lost & Found (${posts.length})`]]} active={tab} onChange={setTab} />
      <div className="card-list">
        {rows.length === 0 && <Empty text="Nothing here yet." />}
        {rows.map(r => (
          <article key={r.id} className="card notification-row">
            <div className="item-details"><span className="item-title">{r.title}</span><span className="item-meta">{r.meta}</span></div>
            <button className="download-btn" title="Delete" onClick={() => confirmAction('Delete this item?') && r.del()}><i className="fa-solid fa-trash" /></button>
          </article>
        ))}
      </div>
      {editing && <FormModal title="Edit Profile" submitLabel="Save" onSubmit={save} onClose={() => setEditing(false)} initial={user}
        fields={[
          { name: 'name', label: 'Full name', required: true }, { name: 'regNo', label: 'Registration number' },
          { name: 'department', label: 'Department', type: 'select', options: DEPARTMENTS }, { name: 'program', label: 'Program' },
          { name: 'semester', label: 'Semester', type: 'select', options: SEMESTERS }, { name: 'phone', label: 'Phone' },
          { name: 'bio', label: 'Bio', type: 'textarea' }
        ]} />}
    </div>
  );
}
