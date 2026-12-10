import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader, Tabs } from '../components/ui';
import { OPPORTUNITY_TYPES } from '../data/constants';
import { formatDate } from '../utils';

export default function Opportunities() {
  const { db } = useApp();
  const [type, setType] = useState('all');
  const items = db.opportunities.filter(o => type === 'all' || o.type === type).sort((a, b) => a.deadline.localeCompare(b.deadline));
  return (
    <div className="page">
      <PageHeader title="Scholarships & Opportunities" subtitle="Scholarships, internships, competitions, hackathons and more." />
      <Tabs tabs={[['all', 'All'], ...OPPORTUNITY_TYPES.map(t => [t, t])]} active={type} onChange={setType} />
      <div className="grid-cards">
        {items.length === 0 && <Empty text="No opportunities listed." />}
        {items.map(o => (
          <article key={o.id} className="card">
            <div className="review-top"><span className="tag color-green">{o.type}</span><span className="item-meta">Deadline: {formatDate(o.deadline)}</span></div>
            <h4 className="resource-title">{o.title}</h4><p className="preview-subtitle">{o.organization}</p>
            <p className="resource-description">{o.description}</p><p className="item-meta"><b>Eligibility:</b> {o.eligibility}</p>
            <a className="primary-btn apply-btn" href={o.link} target="_blank" rel="noreferrer">Apply Now <i className="fa-solid fa-arrow-up-right-from-square" /></a>
          </article>
        ))}
      </div>
    </div>
  );
}
