import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BookOpen, Compass, Moon, Search, Sun, User } from 'lucide-react';
import { useTrackerStore } from '../store/useTrackerStore';
import { QuickSearchModal } from './QuickSearchModal';

export function LayoutShell() {
  const { theme, toggleTheme, setSearchOpen, lastCourseSlug } = useTrackerStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const activeCourse = lastCourseSlug || 'systems-2027';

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
              <User size={15} /> Profile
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
          <User size={18} />
          <span>Profile</span>
        </NavLink>
      </nav>

      <QuickSearchModal />
    </div>
  );
}
