import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/ui';
import FormModal from '../components/FormModal';
import { DEPARTMENTS, SEMESTERS } from '../data/constants';

export default function Login() {
  const { user, login, register, resetPassword, showToast } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');      // student | admin
  const [mode, setMode] = useState('login');        // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '', regNo: '', department: DEPARTMENTS[0], program: 'BSCS', semester: '1' });
  const [error, setError] = useState('');
  const [showReset, setShowReset] = useState(false);
  const set = (name, value) => setForm(prev => ({ ...prev, [name]: value }));

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (mode === 'register' && role === 'student') {
      if (form.password.length < 6) return setError('Password must be at least 6 characters.');
      const result = register(form);
      if (!result.ok) return setError(result.error);
      return navigate('/');
    }
    const result = login(form.email, form.password, role);
    if (!result.ok) return setError(result.error);
    navigate(result.user.role === 'admin' ? '/admin' : '/');
  }

  const switchRole = (next) => { setRole(next); setMode('login'); setError(''); };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand"><Logo /><div><h1 className="brand-title">CampusConnect</h1><p className="brand-tagline">Learn • Share • Grow</p></div></div>
        <div className="login-tabs">
          <button className={role === 'student' ? 'active' : ''} onClick={() => switchRole('student')}><i className="fa-solid fa-user-graduate" /> Student</button>
          <button className={role === 'admin' ? 'active' : ''} onClick={() => switchRole('admin')}><i className="fa-solid fa-user-shield" /> Admin</button>
        </div>
        <h2 className="login-heading">{role === 'admin' ? 'Admin Login' : mode === 'register' ? 'Create your account' : 'Student Login'}</h2>

        <form className="modal-form" onSubmit={handleSubmit}>
          {mode === 'register' && role === 'student' && (
            <>
              <label>Full name<input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Mushaf Ali" /></label>
              <label>Registration number<input required value={form.regNo} onChange={e => set('regNo', e.target.value)} placeholder="CIIT/FA24-BSE-030/ATD" /></label>
              <label>Department<select value={form.department} onChange={e => set('department', e.target.value)}>{DEPARTMENTS.map(d => <option key={d}>{d}</option>)}</select></label>
              <div className="form-row">
                <label>Program<input required value={form.program} onChange={e => set('program', e.target.value)} /></label>
                <label>Semester<select value={form.semester} onChange={e => set('semester', e.target.value)}>{SEMESTERS.map(s => <option key={s}>{s}</option>)}</select></label>
              </div>
            </>
          )}
          <label>Email<input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder={role === 'admin' ? 'admin@campusconnect.pk' : 'you@student.pk'} /></label>
          <label>Password<input type="password" required value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-btn full-width-btn login-submit" type="submit">{mode === 'register' && role === 'student' ? 'Create Account' : 'Login'}</button>
        </form>

        {role === 'student' && (
          <div className="login-links">
            <button className="link-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'New student? Register here' : 'Already have an account? Login'}
            </button>
            {mode === 'login' && <button className="link-btn" onClick={() => setShowReset(true)}>Forgot password?</button>}
          </div>
        )}
        <p className="demo-hint">
          Demo {role === 'admin' ? 'admin: admin@campusconnect.pk / admin123' : 'student: mushaf@student.pk / student123'}
        </p>
      </div>

      {showReset && (
        <FormModal title="Reset password" submitLabel="Reset" onClose={() => setShowReset(false)}
          fields={[{ name: 'email', label: 'Account email', type: 'email', required: true }, { name: 'password', label: 'New password', type: 'password', required: true }]}
          onSubmit={(v) => {
            if (v.password.length < 6) return 'Password must be at least 6 characters.';
            if (!resetPassword(v.email, v.password)) return 'No student account found with that email.';
            showToast('Password updated. You can log in now.');
          }} />
      )}
    </div>
  );
}
