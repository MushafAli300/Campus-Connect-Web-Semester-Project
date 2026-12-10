import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Library from './pages/Library';
import Teachers from './pages/Teachers';
import LostFound from './pages/LostFound';
import Forum from './pages/Forum';
import StudyGroups from './pages/StudyGroups';
import Marketplace from './pages/Marketplace';
import Announcements from './pages/Announcements';
import Events from './pages/Events';
import Opportunities from './pages/Opportunities';
import AiAssistant from './pages/AiAssistant';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import SearchResults from './pages/SearchResults';
import Admin from './pages/Admin';

// Only lets logged-in users with the right role see a page.
function RequireRole({ role }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <HashRouter>
      <AppProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RequireRole role="student" />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/notes" element={<Library kind="notes" />} />
              <Route path="/past-papers" element={<Library kind="papers" />} />
              <Route path="/teachers" element={<Teachers />} />
              <Route path="/teachers/:id" element={<Teachers />} />
              <Route path="/lost-found" element={<LostFound />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/study-groups" element={<StudyGroups />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/events" element={<Events />} />
              <Route path="/opportunities" element={<Opportunities />} />
              <Route path="/ai" element={<AiAssistant />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/search" element={<SearchResults />} />
            </Route>
          </Route>
          <Route element={<RequireRole role="admin" />}>
            <Route element={<Layout />}>
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/:tab" element={<Admin />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppProvider>
    </HashRouter>
  );
}
