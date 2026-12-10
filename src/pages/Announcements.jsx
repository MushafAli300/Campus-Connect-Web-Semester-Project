import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, Tabs } from '../components/ui';
import { ANNOUNCEMENT_CATEGORIES, tagColor } from '../data/constants';
import { formatDate } from '../utils';

export default function Announcements() {
  const { db } = useApp();
  const [category, setCategory] = useState('all');
  const items = db.announcements.filter(a => category === 'all' || a.category === category);
  return (
    <div className="page">
      <PageHeader title="Campus Announcements" subtitle="Official updates published by the university admin." />
      <Tabs tabs={[['all', 'All'], ...ANNOUNCEMENT_CATEGORIES.map(c => [c, c])]} active={category} onChange={setCategory} />
      <div className="card-list">
        {items.length === 0 && <Empty text="No announcements." />}
        {items.map(a => (
          <article key={a.id} className="card">
            <div className="review-top"><span className={`tag ${tagColor[a.category]}`}>{a.category}</span><time className="announcement-date">{formatDate(a.createdAt)}</time></div>
            <h4 className="resource-title">{a.title}</h4><p className="resource-description">{a.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
