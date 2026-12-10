import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PageHeader, confirmAction } from '../components/ui';

export default function Settings() {
  const { db, user, updateUser, remove, logout, showToast } = useApp();
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [blockId, setBlockId] = useState('');
  const settings = user.settings || {};

  const toggle = (key) => updateUser({ settings: { ...settings, [key]: !settings[key] } });
  const changePassword = (event) => {
    event.preventDefault();
    if (passwords.current !== user.password) return showToast('Current password is incorrect.', 'error');
    if (passwords.next.length < 6) return showToast('New password must be at least 6 characters.', 'error');
    if (passwords.next !== passwords.confirm) return showToast('Passwords do not match.', 'error');
    updateUser({ password: passwords.next });
    setPasswords({ current: '', next: '', confirm: '' });
    showToast('Password changed.');
  };
  const block = () => { if (blockId && !user.blocked.includes(blockId)) { updateUser({ blocked: [...user.blocked, blockId] }); showToast('User blocked.'); } setBlockId(''); };
  const deleteAccount = () => {
    if (!confirmAction('Delete your account permanently? This cannot be undone.')) return;
    remove('users', user.id); logout(); navigate('/login');
  };
  const others = db.users.filter(u => u.role === 'student' && u.id !== user.id && !user.blocked.includes(u.id));
  const nameOf = (id) => db.users.find(u => u.id === id)?.name || 'Student';
  const switches = [['notifyReplies', 'Notify me about new notes and forum replies'], ['notifyEvents', 'Event reminders'], ['notifyAnnouncements', 'Announcement updates'], ['showEmail', 'Show my email on my profile']];

  return (
    <div className="page">
      <PageHeader title="Settings" subtitle="Manage your account, privacy and notifications." />
      <div className="two-column-row">
        <section className="card">
          <h4 className="card-title">Notifications &amp; Privacy</h4>
          {switches.map(([key, label]) => (
            <label key={key} className="switch-row"><span>{label}</span><input type="checkbox" checked={!!settings[key]} onChange={() => toggle(key)} /></label>
          ))}
        </section>
        <section className="card">
          <h4 className="card-title">Change Password</h4>
          <form className="modal-form" onSubmit={changePassword}>
            <label>Current password<input type="password" value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} required /></label>
            <label>New password<input type="password" value={passwords.next} onChange={e => setPasswords({ ...passwords, next: e.target.value })} required /></label>
            <label>Confirm new password<input type="password" value={passwords.confirm} onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} required /></label>
            <button className="primary-btn" type="submit">Update Password</button>
          </form>
        </section>
        <section className="card">
          <h4 className="card-title">Saved Resources</h4>
          <p className="item-meta">You have {user.bookmarks.length} saved resource(s).</p>
          <button className="outline-btn small-btn" onClick={() => navigate('/notes?tab=saved')}>View saved</button>
          {user.bookmarks.length > 0 && <button className="outline-btn small-btn" onClick={() => updateUser({ bookmarks: [] })}>Clear all</button>}
        </section>
        <section className="card">
          <h4 className="card-title">Blocked Users</h4>
          <p className="item-meta">Blocked users' forum questions and marketplace listings are hidden from you.</p>
          <div className="toolbar inline-toolbar">
            <select value={blockId} onChange={e => setBlockId(e.target.value)}><option value="">Select a student...</option>{others.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
            <button className="outline-btn small-btn" onClick={block}>Block</button>
          </div>
          {user.blocked.map(id => <p key={id} className="switch-row"><span>{nameOf(id)}</span><button className="outline-btn small-btn" onClick={() => updateUser({ blocked: user.blocked.filter(b => b !== id) })}>Unblock</button></p>)}
        </section>
      </div>
      <section className="card danger-zone">
        <h4 className="card-title">Account</h4>
        <button className="outline-btn small-btn" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
        <button className="delete-listing-btn danger-btn" onClick={deleteAccount}>Delete my account</button>
      </section>
    </div>
  );
}
