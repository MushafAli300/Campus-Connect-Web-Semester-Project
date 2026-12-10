import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, confirmAction } from '../components/ui';
import FormModal from '../components/FormModal';
import ContactButton from '../components/ContactButton';
import { CONDITIONS, MARKET_CATEGORIES, categoryStyle } from '../data/constants';
import { formatPrice, timeAgo } from '../utils';

export default function Marketplace() {
  const { db, user, add, patch, remove, report, showToast } = useApp();
  const [params, setParams] = useSearchParams();
  const [showForm, setShowForm] = useState(params.get('new') === '1');
  const [f, setF] = useState({ search: '', category: '', condition: '', sort: 'newest', mine: false });
  const set = (name, value) => setF(prev => ({ ...prev, [name]: value }));

  const listings = db.listings
    .filter(l => !user.blocked.includes(l.sellerId))
    .filter(l => (l.title + l.description).toLowerCase().includes(f.search.toLowerCase()) && (!f.category || l.category === f.category) && (!f.condition || l.condition === f.condition) && (!f.mine || l.sellerId === user.id))
    .sort((a, b) => f.sort === 'low-high' ? a.price - b.price : f.sort === 'high-low' ? b.price - a.price : b.createdAt.localeCompare(a.createdAt));

  const closeForm = () => { setShowForm(false); if (params.get('new')) setParams({}); };
  const create = (v) => {
    const price = Number(v.price);
    if (!price || price < 1) return 'Please enter a valid price.';
    add('listings', { title: v.title.trim(), category: v.category, condition: v.condition, price, description: v.description.trim(), image: v.image, sellerId: user.id, sellerName: user.name, contact: v.contact.trim(), sold: false });
    set('mine', false);
    showToast('Listing posted.');
  };

  return (
    <div className="page">
      <PageHeader title="Campus Marketplace" subtitle="Buy and sell books, calculators, electronics and more with fellow students.">
        <button className="primary-btn" onClick={() => setShowForm(true)}><i className="fa-solid fa-plus" /> Sell an Item</button>
      </PageHeader>
      <div className="card toolbar">
        <input type="text" placeholder="Search items..." value={f.search} onChange={e => set('search', e.target.value)} />
        <select value={f.category} onChange={e => set('category', e.target.value)}><option value="">All Categories</option>{MARKET_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
        <select value={f.condition} onChange={e => set('condition', e.target.value)}><option value="">Any Condition</option>{CONDITIONS.map(c => <option key={c}>{c}</option>)}</select>
        <select value={f.sort} onChange={e => set('sort', e.target.value)}><option value="newest">Newest first</option><option value="low-high">Price: Low to High</option><option value="high-low">Price: High to Low</option></select>
        <label className="my-listings-toggle"><input type="checkbox" checked={f.mine} onChange={e => set('mine', e.target.checked)} /> My listings only</label>
      </div>
      <p className="listing-count">{listings.length} item{listings.length === 1 ? '' : 's'} found</p>
      <div className="listings-grid">
        {listings.length === 0 && <Empty text="No items found. Try different filters or sell something!" />}
        {listings.map(l => {
          const style = categoryStyle[l.category] || categoryStyle.Books;
          const mine = l.sellerId === user.id;
          return (
            <article key={l.id} className={`listing-card ${l.sold ? 'sold' : ''}`}>
              <div className={`listing-image ${style.color}`}>
                {l.image ? <img className="cover-image" src={l.image} alt={l.title} /> : <i className={`fa-solid ${style.icon}`} />}
                {l.sold && <span className="sold-badge">SOLD</span>}
              </div>
              <div className="listing-body">
                <div className="listing-tags"><span className={`tag ${style.color}`}>{l.category}</span><span className="tag tag-green">{l.condition}</span></div>
                <h4 className="listing-title">{l.title}</h4>
                <p className="listing-description">{l.description || 'No description.'}</p>
                <p className="listing-price">{formatPrice(l.price)}</p>
                <p className="listing-seller"><i className="fa-solid fa-user" /> {l.sellerName} • {timeAgo(l.createdAt)}</p>
                <div className="listing-actions">
                  {mine ? (<>
                    <button className="mark-sold-btn" onClick={() => patch('listings', l.id, { sold: !l.sold })}>{l.sold ? 'Mark Available' : 'Mark Sold'}</button>
                    <button className="delete-listing-btn" onClick={() => confirmAction('Delete this listing?') && remove('listings', l.id)}>Delete</button>
                  </>) : (<>
                    <ContactButton contact={l.contact} label="Contact Seller" className="contact-seller-btn" disabled={l.sold} />
                    <button className="outline-btn small-btn" onClick={() => report('listing', l.id, l.title)}>Report</button>
                  </>)}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {showForm && <FormModal title="Sell an Item" submitLabel="Post Listing" onSubmit={create} onClose={closeForm}
        fields={[
          { name: 'title', label: 'Item name', required: true, placeholder: 'e.g. Database Systems Book', maxLength: 60 },
          { name: 'category', label: 'Category', type: 'select', options: MARKET_CATEGORIES },
          { name: 'condition', label: 'Condition', type: 'select', options: CONDITIONS, default: 'Used' },
          { name: 'price', label: 'Price (Rs.)', type: 'number', required: true, min: 1, placeholder: '1200' },
          { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Edition, defects, why you are selling...' },
          { name: 'image', label: 'Item picture', type: 'image' },
          { name: 'contact', label: 'Contact (phone / WhatsApp / email)', required: true, placeholder: '03XX-XXXXXXX' }
        ]} />}
    </div>
  );
}
