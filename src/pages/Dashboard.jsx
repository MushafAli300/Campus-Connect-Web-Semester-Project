import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Avatar, Stars } from '../components/ui';
import ContactButton from '../components/ContactButton';
import { downloadResource, teacherRating } from '../services/helpers';
import { formatDate, timeAgo } from '../utils';
import { categoryStyle, tagColor, typeColor, typeIcon } from '../data/constants';

export default function Dashboard() {
  const { db, user, patch, showToast } = useApp();
  const navigate = useNavigate();
  const firstName = user.name.split(' ')[0];

  const myNotes = db.resources.filter(r => r.uploaderId === user.id).length;
  const myGroups = db.groups.filter(g => g.members.includes(user.id)).length;
  const unread = db.notifications.filter(n => n.userId === user.id && !n.read).length;
  const recentNotes = db.resources.filter(r => r.kind === 'notes').slice(0, 4);
  const topTeacher = [...db.teachers].sort((a, b) => teacherRating(db, b.id).overall - teacherRating(db, a.id).overall)[0];
  const featuredPost = db.lostFound.find(l => !l.resolved);
  const featuredGroup = db.groups[0];
  const upcomingEvents = [...db.events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const joinedFeatured = featuredGroup?.members.includes(user.id);

  const stats = [
    ['color-blue', 'fa-file-lines', 'My Notes', myNotes, 'View All', '/notes?tab=mine'],
    ['color-green', 'fa-user-group', 'Study Groups', myGroups, 'Join Groups', '/study-groups'],
    ['color-purple', 'fa-bookmark', 'Saved Resources', user.bookmarks.length, 'View Saved', '/notes?tab=saved'],
    ['color-orange', 'fa-bell', 'Pending Notifications', unread, 'View All', '/notifications']
  ];
  const quickAccess = [
    ['color-blue', 'fa-file-lines', 'Upload Notes', '/notes?upload=1'], ['color-green', 'fa-file', 'Find Past Papers', '/past-papers'],
    ['color-blue', 'fa-user-graduate', 'Find a Teacher', '/teachers'], ['color-purple', 'fa-magnifying-glass', 'Report Lost Item', '/lost-found?new=1'],
    ['color-green', 'fa-user-group', 'Create Group', '/study-groups?new=1'], ['color-orange', 'fa-cart-shopping', 'List for Marketplace', '/marketplace?new=1']
  ];
  const aiTools = [
    ['color-purple', 'fa-calendar-check', 'Summarize PDF', 'Get key points in seconds', 'summary'],
    ['color-green', 'fa-pen-to-square', 'Generate Quiz', 'Create MCQs from your notes', 'quiz'],
    ['color-blue', 'fa-circle-question', 'Ask Questions', 'Get instant answers', 'chat'],
    ['color-orange', 'fa-calendar-days', 'Study Plan', 'Plan your study schedule', 'plan'],
    ['color-red', 'fa-clone', 'Flashcards', 'Turn notes into flashcards', 'flashcards']
  ];

  const toggleEvent = (event) => {
    const joined = event.registered.includes(user.id);
    patch('events', event.id, { registered: joined ? event.registered.filter(i => i !== user.id) : [...event.registered, user.id] });
    showToast(joined ? 'Registration cancelled.' : `Registered for ${event.title}.`);
  };
  const joinGroup = () => {
    if (joinedFeatured) return navigate('/study-groups');
    if (featuredGroup.members.length >= featuredGroup.max) return showToast('This group is full.', 'error');
    patch('groups', featuredGroup.id, { members: [...featuredGroup.members, user.id] });
    showToast(`Joined ${featuredGroup.name}.`);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-left">
        <section className="welcome-banner">
          <p className="welcome-greeting">Welcome back,</p>
          <h2 className="welcome-name">Hello, {firstName} 👋</h2>
          <h3 className="welcome-slogan">Your journey to success starts here!</h3>
          <hr className="welcome-divider" />
          <p className="welcome-description">Access notes, connect with peers, find resources, and make the most of your university life.</p>
        </section>

        <div className="stats-grid">
          {stats.map(([color, icon, label, number, linkText, to]) => (
            <Link key={label} to={to} className="card stat-card">
              <div className={`stat-icon ${color}`}><i className={`fa-solid ${icon}`} /></div>
              <div><p className="stat-label">{label}</p><strong className="stat-number">{number}</strong><span className="stat-link">{linkText} →</span></div>
            </Link>
          ))}
        </div>

        <div className="two-column-row">
          <section className="card">
            <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-bullhorn" /> Latest Announcements</h4><Link className="view-all-link" to="/announcements">View All →</Link></div>
            {db.announcements.slice(0, 4).map(a => (
              <Link to="/announcements" key={a.id} className="announcement-item">
                <span className={`tag announcement-tag ${tagColor[a.category]}`}>{a.category}</span>
                <div className="item-details"><span className="item-title">{a.title}</span><span className="item-meta">{a.text}</span></div>
                <time className="announcement-date">{formatDate(a.createdAt)}</time>
              </Link>
            ))}
          </section>
          <section className="card">
            <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-file-lines" /> Recently Added Notes</h4><Link className="view-all-link" to="/notes">View All →</Link></div>
            {recentNotes.map(n => (
              <div key={n.id} className="note-item">
                <div className={`file-icon ${typeColor(n.type)}`}><i className={`fa-solid ${typeIcon[n.type] || 'fa-file-lines'}`} /></div>
                <div className="item-details"><span className="item-title">{n.title}</span><span className="item-meta">By {n.uploaderName} • {timeAgo(n.createdAt)}</span></div>
                <button className="download-btn" title="Download" onClick={() => { downloadResource(n, patch); showToast('Download started.'); }}><i className="fa-solid fa-download" /></button>
              </div>
            ))}
          </section>
        </div>

        <section className="card">
          <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-bolt" /> Quick Access</h4></div>
          <div className="quick-access-list">
            {quickAccess.map(([color, icon, label, to]) => (
              <button key={label} className="quick-access-btn" onClick={() => navigate(to)}>
                <span className={`file-icon ${color}`}><i className={`fa-solid ${icon}`} /></span>{label}
              </button>
            ))}
          </div>
        </section>

        <div className="three-column-row">
          <section className="card">
            <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-user-graduate" /> Teacher Reviews</h4><Link className="view-all-link" to="/teachers">View All →</Link></div>
            {topTeacher && (<>
              <div className="preview-item">
                <Avatar user={{ name: topTeacher.name }} large />
                <div><p className="preview-title">{topTeacher.name}</p><p className="preview-subtitle">{topTeacher.department}</p><Stars value={teacherRating(db, topTeacher.id).overall} /></div>
              </div>
              <button className="outline-btn" onClick={() => navigate(`/teachers/${topTeacher.id}`)}>View Details →</button>
            </>)}
          </section>
          <section className="card">
            <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-magnifying-glass" /> Lost &amp; Found</h4><Link className="view-all-link" to="/lost-found">View All →</Link></div>
            {featuredPost ? (<>
              <div className="preview-item">
                {featuredPost.photo ? <img className="item-photo" src={featuredPost.photo} alt={featuredPost.item} /> : <div className="item-photo wallet-photo" />}
                <div><p className="preview-title">{featuredPost.item} <span className={`tag ${featuredPost.type === 'Found' ? 'tag-green' : 'tag-red'}`}>{featuredPost.type}</span></p>
                  <p className="preview-subtitle"><i className="fa-solid fa-location-dot" /> {featuredPost.location}</p><p className="preview-subtitle"><i className="fa-regular fa-calendar" /> {formatDate(featuredPost.date)}</p></div>
              </div>
              <ContactButton contact={featuredPost.contact} />
            </>) : <p className="empty-state">No active posts.</p>}
          </section>
          <section className="card">
            <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-user-group" /> Study Groups</h4><Link className="view-all-link" to="/study-groups">View All →</Link></div>
            {featuredGroup && (<>
              <div className="preview-item">
                <div className="item-photo group-photo"><i className="fa-solid fa-database" /></div>
                <div><p className="preview-title">{featuredGroup.name}</p><p className="preview-subtitle">{featuredGroup.members.length}/{featuredGroup.max} members</p><p className="preview-subtitle">{featuredGroup.purpose}</p></div>
              </div>
              <button className="outline-btn" onClick={joinGroup}>{joinedFeatured ? 'Open Groups' : 'Join Group'}</button>
            </>)}
          </section>
        </div>

        <section className="ai-banner">
          <div className="ai-banner-robot"><i className="fa-solid fa-robot" /></div>
          <div className="ai-banner-text">
            <h3>Your AI-Powered Learning Companion</h3><p>Summarize notes, generate quizzes, get instant answers and more!</p>
            <button className="primary-btn white-btn" onClick={() => navigate('/ai')}>Start Now →</button>
          </div>
          <ul className="ai-banner-features">
            <li><i className="fa-solid fa-file-pdf" /> Summarize PDFs</li><li><i className="fa-solid fa-circle-question" /> Generate Quizzes</li>
            <li><i className="fa-solid fa-calendar-days" /> Study Plan</li><li><i className="fa-solid fa-clone" /> Flashcards</li>
          </ul>
        </section>
      </div>

      <div className="dashboard-right">
        <section className="card">
          <div className="card-header"><h4 className="card-title"><i className="fa-regular fa-calendar-check" /> Upcoming Events</h4><Link className="view-all-link" to="/events">View All →</Link></div>
          {upcomingEvents.map(e => {
            const date = new Date(e.date);
            const joined = e.registered.includes(user.id);
            return (
              <div key={e.id} className="event-item">
                <div className="event-date"><span className="event-day">{String(date.getDate()).padStart(2, '0')}</span><span className="event-month">{date.toLocaleString('en', { month: 'short' }).toUpperCase()}</span></div>
                <div className="item-details"><span className="item-title">{e.title}</span><span className="item-meta"><i className="fa-regular fa-clock" /> {e.time}</span><span className="item-meta"><i className="fa-solid fa-location-dot" /> {e.place}</span></div>
                <button className={`primary-btn register-btn ${joined ? 'registered' : ''}`} onClick={() => toggleEvent(e)}>{joined ? 'Registered' : 'Register'}</button>
              </div>
            );
          })}
        </section>

        <section className="card">
          <div className="card-header ai-assistant-header"><i className="fa-solid fa-robot" /><div><h4 className="card-title">AI Study Assistant</h4><p className="preview-subtitle">Your smart study companion</p></div></div>
          {aiTools.map(([color, icon, title, text, tool]) => (
            <div key={title} className={`ai-tool ${color}`} onClick={() => navigate(`/ai?tool=${tool}`)} role="button" tabIndex="0">
              <span className={`file-icon ${color}`}><i className={`fa-solid ${icon}`} /></span>
              <div><span className="item-title">{title}</span><span className="item-meta">{text}</span></div>
            </div>
          ))}
          <button className="primary-btn full-width-btn" onClick={() => navigate('/ai')}>Open AI Assistant →</button>
        </section>

        <section className="card">
          <div className="card-header"><h4 className="card-title"><i className="fa-solid fa-magnifying-glass" /> Recent Lost &amp; Found</h4><Link className="view-all-link" to="/lost-found">View All →</Link></div>
          {db.lostFound.slice(0, 2).map(l => (
            <div key={l.id} className="lost-found-item">
              {l.photo ? <img className="item-photo" src={l.photo} alt={l.item} /> : <div className={`item-photo ${l.category === 'Earphones' ? 'earphones-photo' : 'wallet-photo'}`}>{l.category === 'Earphones' && <i className="fa-solid fa-headphones" />}</div>}
              <div className="item-details"><span className={`tag ${l.type === 'Found' ? 'tag-green' : 'tag-red'}`}>{l.type}</span><span className="item-title">{l.item}</span><span className="item-meta"><i className="fa-solid fa-location-dot" /> {l.location} • {formatDate(l.date)}</span></div>
              <Link to="/lost-found" className="contact-btn">Contact</Link>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
