import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, Tabs } from '../components/ui';
import { EVENT_CATEGORIES } from '../data/constants';

export default function Events() {
  const { db, user, patch, showToast } = useApp();
  const [category, setCategory] = useState('all');
  const events = db.events.filter(e => category === 'all' || e.category === category).sort((a, b) => a.date.localeCompare(b.date));

  const toggle = (event) => {
    const joined = event.registered.includes(user.id);
    patch('events', event.id, { registered: joined ? event.registered.filter(i => i !== user.id) : [...event.registered, user.id] });
    showToast(joined ? 'Registration cancelled.' : `Registered for ${event.title}.`);
  };

  return (
    <div className="page">
      <PageHeader title="Events" subtitle="Workshops, seminars, competitions and society activities." />
      <Tabs tabs={[['all', 'All'], ...EVENT_CATEGORIES.map(c => [c, c])]} active={category} onChange={setCategory} />
      <div className="card-list">
        {events.length === 0 && <Empty text="No events in this category." />}
        {events.map(e => {
          const date = new Date(e.date);
          const joined = e.registered.includes(user.id);
          return (
            <article key={e.id} className="card event-row">
              <div className="event-date"><span className="event-day">{String(date.getDate()).padStart(2, '0')}</span><span className="event-month">{date.toLocaleString('en', { month: 'short' }).toUpperCase()}</span></div>
              <div className="item-details"><h4 className="resource-title">{e.title}</h4><p className="item-meta"><span className="tag color-purple">{e.category}</span> <i className="fa-regular fa-clock" /> {e.time} • <i className="fa-solid fa-location-dot" /> {e.place}</p><p className="item-meta">{e.registered.length} registered</p></div>
              <button className={`primary-btn register-btn ${joined ? 'registered' : ''}`} onClick={() => toggle(e)}>{joined ? 'Registered ✓' : 'Register'}</button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
