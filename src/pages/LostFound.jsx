import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, Tabs, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import ContactButton from '../components/ContactButton';
import { LOST_FOUND_CATEGORIES } from '../data/constants';
import { findMatches } from '../services/helpers';
import { formatDate } from '../utils';

export default function LostFound() {
  const { db, user, add, patch, remove, report, notify, showToast } = useApp();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(params.get('new') === '1');

  const posts = db.lostFound
    .filter(p => tab === 'all' ? !p.resolved : tab === 'resolved' ? p.resolved : tab === 'mine' ? p.userId === user.id : (p.type.toLowerCase() === tab && !p.resolved))
    .filter(p => (p.item + p.description + p.location).toLowerCase().includes(search.toLowerCase()));

  const closeForm = () => { setShowForm(false); if (params.get('new')) setParams({}); };

  const submit = (v) => {
    const post = add('lostFound', { type: v.type, item: v.item.trim(), category: v.category, description: v.description.trim(), date: v.date, location: v.location.trim(), contact: v.contact.trim(), photo: v.photo, userId: user.id, userName: user.name, resolved: false });
    // Tell both sides when a possible match exists
    findMatches(post, db.lostFound).forEach(match => {
      notify(match.userId, 'Possible lost & found match', `A new "${post.item}" post may match your "${match.item}" post.`, '/lost-found');
      notify(user.id, 'Possible lost & found match', `Your post may match "${match.item}" posted by ${match.userName}.`, '/lost-found');
    });
    showToast('Post published.');
  };

  const fields = [
    { name: 'type', label: 'I...', type: 'select', options: ['Lost', 'Found'] },
    { name: 'item', label: 'Item name', required: true, placeholder: 'e.g. Black Wallet' },
    { name: 'category', label: 'Category', type: 'select', options: LOST_FOUND_CATEGORIES },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'date', label: 'Date', type: 'date', required: true, default: new Date().toISOString().slice(0, 10) },
    { name: 'location', label: 'Location', required: true, placeholder: 'e.g. University Library' },
    { name: 'contact', label: 'Contact (phone / email)', required: true },
    { name: 'photo', label: 'Photo (optional)', type: 'image' }
  ];

  return (
    <div className="page">
      <PageHeader title="Lost & Found" subtitle="Help fellow students find their belongings.">
        <button className="primary-btn lost-btn" onClick={() => setShowForm(true)}><i className="fa-solid fa-plus" /> I Lost / Found Something</button>
      </PageHeader>
      <Tabs tabs={[['all', 'All Active'], ['lost', 'Lost'], ['found', 'Found'], ['mine', 'My Posts'], ['resolved', 'Resolved']]} active={tab} onChange={setTab} />
      <div className="card toolbar"><input type="text" placeholder="Search items, locations..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div className="listings-grid">
        {posts.length === 0 && <Empty text="No posts found." />}
        {posts.map(p => {
          const matches = p.resolved ? [] : findMatches(p, db.lostFound);
          return (
            <article key={p.id} className={`listing-card ${p.resolved ? 'sold' : ''}`}>
              <div className={`listing-image ${p.type === 'Found' ? 'color-green' : 'color-red'}`}>
                {p.photo ? <img className="cover-image" src={p.photo} alt={p.item} /> : <i className="fa-solid fa-box-open" />}
                {p.resolved && <span className="sold-badge">RESOLVED</span>}
              </div>
              <div className="listing-body">
                <div className="listing-tags"><span className={`tag ${p.type === 'Found' ? 'tag-green' : 'tag-red'}`}>{p.type}</span><span className="tag color-blue">{p.category}</span></div>
                <h4 className="listing-title">{p.item}</h4>
                <p className="listing-description">{p.description}</p>
                <p className="listing-seller"><i className="fa-solid fa-location-dot" /> {p.location} • {formatDate(p.date)}</p>
                <p className="listing-seller">Posted by {p.userName}</p>
                {matches.length > 0 && <p className="match-badge">🔔 Possible match: {matches[0].type} – {matches[0].item} at {matches[0].location}</p>}
                <div className="listing-actions">
                  {p.userId === user.id ? (<>
                    {!p.resolved && <button className="mark-sold-btn" onClick={() => patch('lostFound', p.id, { resolved: true })}>Mark Resolved</button>}
                    <button className="delete-listing-btn" onClick={() => confirmAction('Delete this post?') && remove('lostFound', p.id)}>Delete</button>
                  </>) : (<>
                    <ContactButton contact={p.contact} className="contact-seller-btn" disabled={p.resolved} />
                    <button className="outline-btn small-btn" onClick={() => report('lostFound', p.id, p.item)}>Report</button>
                  </>)}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {showForm && <FormModal title="New Lost & Found Post" fields={fields} submitLabel="Post" onSubmit={submit} onClose={closeForm} />}
    </div>
  );
}
