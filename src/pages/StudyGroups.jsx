import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, Tabs, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import Modal from '../components/Modal';
import { timeAgo } from '../utils';

export default function StudyGroups() {
  const { db, user, add, patch, remove, notify, showToast } = useApp();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(params.get('new') === '1');
  const [openId, setOpenId] = useState(null);
  const [postText, setPostText] = useState('');

  const groups = db.groups.filter(g => (tab === 'all' || g.members.includes(user.id)) && (g.name + g.course + g.purpose).toLowerCase().includes(search.toLowerCase()));
  const open = db.groups.find(g => g.id === openId);
  const closeCreate = () => { setShowCreate(false); if (params.get('new')) setParams({}); };

  const create = (v) => {
    const max = Number(v.max);
    if (!max || max < 2) return 'Maximum members must be at least 2.';
    add('groups', { name: v.name.trim(), course: v.course.trim(), purpose: v.purpose.trim(), max, members: [user.id], ownerId: user.id, posts: [] });
    showToast('Study group created.');
  };
  const join = (g) => {
    if (g.members.length >= g.max) return showToast('This group is full.', 'error');
    patch('groups', g.id, { members: [...g.members, user.id] });
    if (g.ownerId !== user.id) notify(g.ownerId, 'New group member', `${user.name} joined ${g.name}.`, '/study-groups');
    showToast(`Joined ${g.name}.`);
  };
  const leave = (g) => { patch('groups', g.id, { members: g.members.filter(m => m !== user.id) }); showToast('You left the group.'); };
  const post = (event) => {
    event.preventDefault();
    if (!postText.trim()) return;
    patch('groups', open.id, { posts: [{ id: Math.random().toString(36).slice(2), userId: user.id, userName: user.name, text: postText.trim(), createdAt: new Date().toISOString() }, ...open.posts] });
    setPostText('');
  };
  const nameOf = (id) => db.users.find(u => u.id === id)?.name || 'Student';

  return (
    <div className="page">
      <PageHeader title="Study Groups" subtitle="Create or join groups to study together.">
        <button className="primary-btn" onClick={() => setShowCreate(true)}><i className="fa-solid fa-plus" /> Create Group</button>
      </PageHeader>
      <Tabs tabs={[['all', 'All Groups'], ['mine', 'My Groups']]} active={tab} onChange={setTab} />
      <div className="card toolbar"><input type="text" placeholder="Search groups or courses..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div className="grid-cards">
        {groups.length === 0 && <Empty text="No groups found." />}
        {groups.map(g => {
          const joined = g.members.includes(user.id);
          return (
            <article key={g.id} className="card group-card">
              <div className="preview-item"><div className="item-photo group-photo"><i className="fa-solid fa-user-group" /></div>
                <div><p className="preview-title">{g.name}</p><p className="preview-subtitle">{g.course} • {g.members.length}/{g.max} members</p><p className="preview-subtitle">{g.purpose}</p></div></div>
              <div className="listing-actions">
                {joined ? <button className="contact-seller-btn" onClick={() => setOpenId(g.id)}>Open Group</button> : <button className="contact-seller-btn" onClick={() => join(g)}>Join Group</button>}
                {joined && g.ownerId !== user.id && <button className="outline-btn small-btn" onClick={() => leave(g)}>Leave</button>}
                {g.ownerId === user.id && <button className="delete-listing-btn" onClick={() => confirmAction('Delete this group?') && remove('groups', g.id)}>Delete</button>}
              </div>
            </article>
          );
        })}
      </div>
      {showCreate && <FormModal title="Create Study Group" submitLabel="Create" onSubmit={create} onClose={closeCreate}
        fields={[{ name: 'name', label: 'Group name', required: true, placeholder: 'Database Systems – BSCS 5th' }, { name: 'course', label: 'Course', required: true }, { name: 'purpose', label: 'Purpose', type: 'textarea', required: true }, { name: 'max', label: 'Maximum members', type: 'number', default: '30', min: 2 }]} />}
      {open && (
        <Modal title={open.name} onClose={() => setOpenId(null)} wide>
          <p className="item-meta">{open.course} • {open.purpose}</p>
          <p className="item-meta"><b>Members ({open.members.length}/{open.max}):</b> {open.members.map(nameOf).join(', ')}</p>
          <form className="modal-form" onSubmit={post}>
            <label>Share with the group<textarea rows="2" value={postText} onChange={e => setPostText(e.target.value)} placeholder="Post a message, schedule or question..." /></label>
            <div className="modal-actions"><button className="primary-btn" type="submit">Post</button></div>
          </form>
          {open.posts.length === 0 && <Empty text="No posts yet." />}
          {open.posts.map(p => <div className="answer" key={p.id}><p>{p.text}</p><p className="item-meta">{p.userName} • {timeAgo(p.createdAt)}</p></div>)}
        </Modal>
      )}
    </div>
  );
}
