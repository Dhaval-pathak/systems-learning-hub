import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BarChart3, BookOpen, Compass, Lock, LogIn, LogOut, Moon, Search, Sun, X } from 'lucide-react';
import { useAuthState, useOwnerLogin, useOwnerLogout } from '../hooks/useRoadmap';
import { useTrackerStore } from '../store/useTrackerStore';
import { QuickSearchModal } from './QuickSearchModal';

export function LayoutShell() {
  const { theme, toggleTheme, setSearchOpen, lastCourseSlug } = useTrackerStore();
  const { data: auth } = useAuthState();
  const loginMutation = useOwnerLogin();
  const logoutMutation = useOwnerLogout();

  const [loginOpen, setLoginOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const activeCourse = lastCourseSlug || 'systems-2027';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    loginMutation.mutate(password, {
      onSuccess: () => {
        setPassword('');
        setLoginOpen(false);
      },
      onError: (err) => setAuthErr(err instanceof Error ? err.message : 'Invalid password'),
    });
  };

  return (
    <div className="app-root">
      <header className="topbar">
        <div className="topbar-left">
          <Link to="/" className="brand-link">
            <span className="brand-mark">&gt;_</span>
            <span>devsystems</span>
          </Link>

          <nav className="top-nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
            >
              <Compass size={15} /> Courses
            </NavLink>
            <NavLink
              to={`/courses/${activeCourse}`}
              className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
            >
              <BookOpen size={15} /> Curriculum
            </NavLink>
            <NavLink
              to="/progress"
              className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={15} /> Progress
            </NavLink>
          </nav>
        </div>

        <div className="topbar-right">
          <button
            className="search-trigger"
            onClick={() => setSearchOpen(true)}
            aria-label="Search concepts"
          >
            <Search size={15} />
            <span className="search-label">Search</span>
            <span className="kbd-hint">Ctrl K</span>
          </button>

          {auth?.backendReachable && auth.authenticated && (
            <button
              className="btn btn-sm"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              title="Sign out"
            >
              <LogOut size={14} />
              <span className="auth-btn-label">Sign Out</span>
            </button>
          )}

          {auth?.backendReachable && !auth.authenticated && auth.authConfigured && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                setAuthErr('');
                setLoginOpen(true);
              }}
              title="Admin Login"
            >
              <LogIn size={14} />
              <span className="auth-btn-label">Login</span>
            </button>
          )}

          <button
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Soft Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer">
        <span>Self-Paced Systems &amp; Engineering Platform</span>
        <div style={{ display: 'flex', gap: 14 }}>
          <Link to="/tools">Calculators</Link>
          <a
            href="https://www.youtube.com/watch?v=MvBQdxyJw9g"
            target="_blank"
            rel="noreferrer"
          >
            Source Video
          </a>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <Compass size={18} />
          <span>Courses</span>
        </NavLink>
        <NavLink
          to={`/courses/${activeCourse}`}
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <BookOpen size={18} />
          <span>Curriculum</span>
        </NavLink>
        <NavLink
          to="/progress"
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <BarChart3 size={18} />
          <span>Progress</span>
        </NavLink>
      </nav>

      {/* Owner Login Modal (Navbar Triggered) */}
      {loginOpen && (
        <div className="modal-backdrop" onClick={() => setLoginOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <Lock size={16} color="var(--accent)" /> Owner Login
              </span>
              <button className="icon-btn" onClick={() => setLoginOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                autoFocus
                type="password"
                className="input"
                placeholder="Enter password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {authErr && (
                <div style={{ color: 'var(--status-forgot)', fontSize: '0.82rem' }}>
                  {authErr}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn" onClick={() => setLoginOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loginMutation.isPending}>
                  {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <QuickSearchModal />
    </div>
  );
}
