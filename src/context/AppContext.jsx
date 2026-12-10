import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { seedData } from '../data/seed';
import { uid } from '../utils';

// This file acts as the "database" for now. When the backend is ready,
// replace the functions below (add / patch / remove / login ...) with API calls.
const DB_KEY = 'campusconnect-db-v1';
const SESSION_KEY = 'campusconnect-session-v1';
const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

function loadDb() {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY));
    if (saved && saved.users) return saved;
  } catch { /* use seed data */ }
  return seedData();
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(loadDb);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY));
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text, kind = 'success') => {
    setToast({ text, kind });
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
    catch { showToast('Browser storage is full. Delete some uploaded files.', 'error'); }
  }, [db, showToast]);

  const user = db.users.find(u => u.id === sessionId && !u.suspended) || null;

  // ----- generic data helpers -----
  const add = (collection, item) => {
    const record = { id: uid(), createdAt: new Date().toISOString(), ...item };
    setDb(prev => ({ ...prev, [collection]: [record, ...prev[collection]] }));
    return record;
  };
  const patch = (collection, id, changes) =>
    setDb(prev => ({
      ...prev,
      [collection]: prev[collection].map(r => r.id === id ? { ...r, ...(typeof changes === 'function' ? changes(r) : changes) } : r)
    }));
  const remove = (collection, id) =>
    setDb(prev => ({ ...prev, [collection]: prev[collection].filter(r => r.id !== id) }));

  // ----- notifications -----
  const notify = (userId, title, text = '', link = '/notifications') => add('notifications', { userId, title, text, link, read: false });
  const notifyAllStudents = (title, text, link) =>
    setDb(prev => ({
      ...prev,
      notifications: [
        ...prev.users.filter(u => u.role === 'student' && !u.suspended).map(u => ({ id: uid(), createdAt: new Date().toISOString(), userId: u.id, title, text, link, read: false })),
        ...prev.notifications
      ]
    }));

  // ----- authentication -----
  const login = (email, password, role) => {
    const found = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.role === role);
    if (!found || found.password !== password) return { ok: false, error: 'Incorrect email or password.' };
    if (found.suspended) return { ok: false, error: 'This account has been suspended. Contact the admin.' };
    localStorage.setItem(SESSION_KEY, found.id);
    setSessionId(found.id);
    return { ok: true, user: found };
  };

  const register = (form) => {
    if (db.users.some(u => u.email.toLowerCase() === form.email.trim().toLowerCase()))
      return { ok: false, error: 'An account with this email already exists.' };
    const id = uid();
    const newUser = {
      id, role: 'student', name: form.name.trim(), email: form.email.trim(), password: form.password, regNo: form.regNo.trim(),
      department: form.department, program: form.program, semester: form.semester, bio: '', phone: '', avatar: '',
      bookmarks: [], blocked: [], suspended: false, createdAt: new Date().toISOString(),
      settings: { notifyReplies: true, notifyEvents: true, notifyAnnouncements: true, showEmail: false }
    };
    setDb(prev => ({ ...prev, users: [...prev.users, newUser] }));
    notify(id, 'Welcome to CampusConnect!', 'Start by uploading notes or joining a study group.', '/');
    localStorage.setItem(SESSION_KEY, id);
    setSessionId(id);
    return { ok: true };
  };

  const logout = () => { localStorage.removeItem(SESSION_KEY); setSessionId(null); };

  const resetPassword = (email, newPassword) => {
    const found = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.role === 'student');
    if (!found) return false;
    patch('users', found.id, { password: newPassword });
    return true;
  };

  const updateUser = (changes) => patch('users', user.id, changes);

  const report = (type, targetId, title) => {
    if (db.reports.some(r => r.targetId === targetId && r.reporterId === user.id)) return showToast('You already reported this.', 'error');
    add('reports', { type, targetId, title, reporterId: user.id, reporterName: user.name });
    showToast('Reported. An admin will review it.');
  };

  const value = { db, user, add, patch, remove, notify, notifyAllStudents, login, register, logout, resetPassword, updateUser, report, showToast };
  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && <div className={`toast toast-${toast.kind}`} role="status">{toast.text}</div>}
    </AppContext.Provider>
  );
}
