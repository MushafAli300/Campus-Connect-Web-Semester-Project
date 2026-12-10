import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Empty, PageHeader } from '../components/ui';

export default function SearchResults() {
  const { db } = useApp();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const match = (...parts) => parts.join(' ').toLowerCase().includes(q);

  const groups = [
    ['Notes & Papers', db.resources.filter(r => match(r.title, r.course, r.description)).map(r => [r.id, r.title, r.course, r.kind === 'papers' ? '/past-papers' : '/notes'])],
    ['Teachers', db.teachers.filter(t => match(t.name, t.courses.join(' '))).map(t => [t.id, t.name, t.department, `/teachers/${t.id}`])],
    ['Events', db.events.filter(e => match(e.title, e.place)).map(e => [e.id, e.title, e.place, '/events'])],
    ['Study Groups', db.groups.filter(g => match(g.name, g.course)).map(g => [g.id, g.name, g.course, '/study-groups'])],
    ['Marketplace', db.listings.filter(l => match(l.title, l.description)).map(l => [l.id, l.title, l.category, '/marketplace'])],
    ['Forum', db.questions.filter(x => match(x.title, x.details, x.tags.join(' '))).map(x => [x.id, x.title, x.course, '/forum'])],
    ['Lost & Found', db.lostFound.filter(l => match(l.item, l.description)).map(l => [l.id, l.item, l.location, '/lost-found'])]
  ].filter(([, items]) => items.length);

  return (
    <div className="page">
      <PageHeader title={`Search results for "${params.get('q') || ''}"`} />
      {groups.length === 0 && <Empty text="No results found." />}
      {groups.map(([label, items]) => (
        <section className="card" key={label}>
          <h4 className="card-title">{label} ({items.length})</h4>
          {items.map(([id, title, meta, to]) => <Link key={id} to={to} className="announcement-item"><div className="item-details"><span className="item-title">{title}</span><span className="item-meta">{meta}</span></div></Link>)}
        </section>
      ))}
    </div>
  );
}
