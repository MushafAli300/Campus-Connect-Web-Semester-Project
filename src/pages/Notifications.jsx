import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader } from '../components/ui';
import { timeAgo } from '../utils';

export default function Notifications() {
  const { db, user, patch, remove } = useApp();
  const navigate = useNavigate();
  const mine = db.notifications.filter(n => n.userId === user.id);

  const open = (n) => { patch('notifications', n.id, { read: true }); navigate(n.link || '/'); };
  const markAllRead = () => mine.filter(n => !n.read).forEach(n => patch('notifications', n.id, { read: true }));
  const clearAll = () => mine.forEach(n => remove('notifications', n.id));

  return (
    <div className="page">
      <PageHeader title="Notifications" subtitle={`${mine.filter(n => !n.read).length} unread`}>
        <button className="outline-btn small-btn" onClick={markAllRead}>Mark all read</button>
        <button className="outline-btn small-btn" onClick={clearAll}>Clear all</button>
      </PageHeader>
      <div className="card-list">
        {mine.length === 0 && <Empty text="You're all caught up!" />}
        {mine.map(n => (
          <article key={n.id} className={`card notification-row ${n.read ? '' : 'unread'}`}>
            <div className="file-icon color-blue"><i className="fa-solid fa-bell" /></div>
            <div className="item-details" onClick={() => open(n)} role="button" tabIndex="0"><span className="item-title">{n.title}</span><span className="item-meta">{n.text} • {timeAgo(n.createdAt)}</span></div>
            {!n.read && <button className="outline-btn small-btn" onClick={() => patch('notifications', n.id, { read: true })}>Mark read</button>}
            <button className="download-btn" title="Delete" onClick={() => remove('notifications', n.id)}><i className="fa-solid fa-trash" /></button>
          </article>
        ))}
      </div>
    </div>
  );
}
