import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Avatar, Logo, useClickOutside } from './ui';
import { timeAgo } from '../utils';

const studentMenu = [
  ['/', 'fa-house', 'Dashboard'], ['/profile', 'fa-user', 'Profile'], ['/notes', 'fa-file-lines', 'Notes & Resources'],
  ['/past-papers', 'fa-file', 'Past Papers'], ['/teachers', 'fa-user-graduate', 'Teacher Reviews'],
  ['/lost-found', 'fa-magnifying-glass', 'Lost & Found'], ['/forum', 'fa-comments', 'Discussion Forum'],
  ['/study-groups', 'fa-user-group', 'Study Groups'], ['/marketplace', 'fa-store', 'Marketplace'],
  ['/announcements', 'fa-bullhorn', 'Announcements'], ['/events', 'fa-calendar-check', 'Events'],
  ['/opportunities', 'fa-award', 'Scholarships & Opportunities'], ['/ai', 'fa-robot', 'AI Study Assistant'],
  ['/notifications', 'fa-bell', 'Notifications'], ['/settings', 'fa-gear', 'Settings']
];
const adminMenu = [
  ['/admin', 'fa-chart-line', 'Overview'], ['/admin/students', 'fa-users', 'Students'], ['/admin/resources', 'fa-file-lines', 'Resources'],
  ['/admin/teachers', 'fa-user-graduate', 'Teachers & Reviews'], ['/admin/marketplace', 'fa-store', 'Marketplace'],
  ['/admin/lost-found', 'fa-magnifying-glass', 'Lost & Found'], ['/admin/forum', 'fa-comments', 'Forum'],
  ['/admin/announcements', 'fa-bullhorn', 'Announcements'], ['/admin/events', 'fa-calendar-check', 'Events'],
  ['/admin/opportunities', 'fa-award', 'Opportunities'], ['/admin/reports', 'fa-flag', 'Reports']
];

export default function Layout() {
  const { db, user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user.role === 'admin';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const bellRef = useRef(null);
  const userMenuRef = useRef(null);
  useClickOutside(bellRef, () => setBellOpen(false));
  useClickOutside(userMenuRef, () => setUserMenuOpen(false));

  useEffect(() => { setSidebarOpen(false); setBellOpen(false); setUserMenuOpen(false); window.scrollTo(0, 0); }, [location.pathname]);

  const myNotifications = db.notifications.filter(n => n.userId === user.id);
  const unreadCount = myNotifications.filter(n => !n.read).length;
  const menu = isAdmin ? adminMenu : studentMenu;

  const handleSearch = (event) => {
    event.preventDefault();
    if (searchText.trim()) navigate(`/search?q=${encodeURIComponent(searchText.trim())}`);
  };
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Logo />
          <div><h2 className="university-name">COMSATS UNIVERSITY</h2><p className="university-campuses">Islamabad | Abbottabad</p></div>
        </div>
        <nav className="sidebar-menu">
          {menu.map(([path, icon, label]) => (
            <NavLink key={path} to={path} end={path === '/' || path === '/admin'} className={({ isActive }) => `menu-link ${isActive ? 'active' : ''}`}>
              <i className={`fa-solid ${icon}`} />{label}
              {label === 'Notifications' && unreadCount > 0 && <span className="menu-badge">{unreadCount}</span>}
            </NavLink>
          ))}
          <button className="menu-link logout-link" onClick={handleLogout}><i className="fa-solid fa-right-from-bracket" />Logout</button>
        </nav>
        <div className="sidebar-footer"><h3>COMSATS UNIVERSITY</h3><p>A Step Towards a Brighter Future</p></div>
      </aside>
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="main-content">
        <header className="topbar">
          <button className="menu-toggle-btn" aria-label="Open menu" onClick={() => setSidebarOpen(!sidebarOpen)}><i className="fa-solid fa-bars" /></button>
          <Link to={isAdmin ? '/admin' : '/'} className="brand">
            <Logo small />
            <div><h1 className="brand-title">CampusConnect</h1><p className="brand-tagline">{isAdmin ? 'Admin Panel' : 'Learn • Share • Grow'}</p></div>
          </Link>
          {!isAdmin && (
            <form className="search-bar" onSubmit={handleSearch}>
              <i className="fa-solid fa-magnifying-glass" />
              <input className="search-input" value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search notes, teachers, events, groups..." />
            </form>
          )}
          <div className="topbar-actions">
            {!isAdmin && (
              <>
                <div className="dropdown-wrapper" ref={bellRef}>
                  <button className="icon-btn" aria-label="Notifications" onClick={() => setBellOpen(!bellOpen)}>
                    <i className="fa-regular fa-bell" />{unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
                  </button>
                  {bellOpen && (
                    <div className="dropdown notification-dropdown">
                      <p className="dropdown-title">Notifications</p>
                      {myNotifications.slice(0, 5).map(n => (
                        <Link key={n.id} to={n.link || '/notifications'} className={`dropdown-item ${n.read ? '' : 'unread'}`}><b>{n.title}</b><small>{n.text} · {timeAgo(n.createdAt)}</small></Link>
                      ))}
                      {!myNotifications.length && <p className="empty-state">No notifications</p>}
                      <Link to="/notifications" className="dropdown-footer">View all notifications</Link>
                    </div>
                  )}
                </div>
                <Link to="/forum" className="icon-btn messages-btn" aria-label="Discussion forum" title="Discussion Forum"><i className="fa-regular fa-message" /></Link>
              </>
            )}
            <div className="dropdown-wrapper" ref={userMenuRef}>
              <button className="user-menu" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <Avatar user={user} />
                <div className="user-info"><p className="user-name">{user.name}</p><p className="user-semester">{isAdmin ? 'Administrator' : `${user.program} - Semester ${user.semester}`}</p></div>
                <i className="fa-solid fa-chevron-down" />
              </button>
              {userMenuOpen && (
                <div className="dropdown">
                  {!isAdmin && <Link to="/profile" className="dropdown-item"><b><i className="fa-solid fa-user" /> My Profile</b></Link>}
                  {!isAdmin && <Link to="/settings" className="dropdown-item"><b><i className="fa-solid fa-gear" /> Settings</b></Link>}
                  <button className="dropdown-item" onClick={handleLogout}><b><i className="fa-solid fa-right-from-bracket" /> Logout</b></button>
                </div>
              )}
            </div>
          </div>
        </header>
        <Outlet />
      </div>
    </>
  );
}
