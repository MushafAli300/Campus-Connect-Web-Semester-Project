import { useEffect } from 'react';
import { initials } from '../utils';
import sealImage from '../assets/seal.png';

export const Logo = ({ small }) => (
  <div className={`university-logo ${small ? 'small' : ''}`}><img src={sealImage} alt="COMSATS logo" /></div>
);

export const Avatar = ({ user, large }) => (
  <div className={`user-avatar ${large ? 'large' : ''}`}>
    {user?.avatar ? <img src={user.avatar} alt={user.name} className="avatar-image" /> : initials(user?.name)}
  </div>
);

export const Stars = ({ value = 0 }) => (
  <span className="rating-stars">{'★'.repeat(Math.round(value))}{'☆'.repeat(5 - Math.round(value))} <span>{value ? value.toFixed(1) : 'No ratings'}</span></span>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="page-header">
    <div><h2 className="page-title">{title}</h2>{subtitle && <p className="page-subtitle">{subtitle}</p>}</div>
    <div className="page-actions">{children}</div>
  </div>
);

export const Empty = ({ text = 'Nothing here yet.' }) => <p className="empty-state">{text}</p>;

export const Tabs = ({ tabs, active, onChange }) => (
  <div className="tabs">
    {tabs.map(([key, label]) => (
      <button key={key} className={`tab-btn ${active === key ? 'active' : ''}`} onClick={() => onChange(key)}>{label}</button>
    ))}
  </div>
);

export function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (event) => { if (ref.current && !ref.current.contains(event.target)) handler(); };
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler]);
}

export const confirmAction = (message) => window.confirm(message);
