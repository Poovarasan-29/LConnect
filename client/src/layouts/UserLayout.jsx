import { useRef, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bell,
  BookOpen,
  Compass,
  Home,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const userNavItems = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/learning', label: 'My Learning', icon: BookOpen },
  { to: '/app/explore', label: 'Explore', icon: Compass },
  { to: '/app/groups', label: 'Groups', icon: Users },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'My Profile', icon: User },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const logoutRef = useRef(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (logoutRef.current) return;
    logoutRef.current = true;
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Signed out.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Could not sign out cleanly.');
    } finally {
      logoutRef.current = false;
      setLoggingOut(false);
    }
  };

  const renderLinks = () => (
    <nav className="space-y-1">
      {userNavItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200/60'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-slate-200 bg-white p-5 transition-transform duration-200 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">LConnect</p>
              <p className="text-[11px] font-medium text-slate-500">Learner Space</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {renderLinks()}
      </aside>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white lg:px-4 lg:py-5 lg:sticky lg:top-0 lg:h-screen">
          <Link to="/" className="flex items-center gap-2.5 px-2 mb-7">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-900">LConnect</p>
              <p className="text-[11px] font-medium text-slate-500">Let&apos;s Connect</p>
            </div>
          </Link>

          <div className="flex-1">{renderLinks()}</div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Anonymous-Ready
            </div>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Post publicly or as Guest. Identities are never exposed to peers.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-sm font-semibold text-slate-900">User Dashboard</p>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Personal learning tracker &amp; community network
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle className="!h-9 !w-9" />
              {user ? (
                <>
                  <Link
                    to="/app/profile"
                    className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-slate-100 transition"
                  >
                    <img
                      src={user.avatar || '/avatars/avatar-1.svg'}
                      alt={user.fullName}
                      className="h-7 w-7 rounded-full"
                    />
                    <span className="text-xs font-semibold text-slate-800 hidden sm:inline">
                      {user.fullName}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="btn-secondary !py-2 !px-3 !text-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary !py-2 !px-3 !text-xs">
                    Sign In
                  </Link>
                  <Link to="/signup" className="btn-primary !py-2 !px-3 !text-xs hidden sm:inline-flex">
                    Join LConnect
                  </Link>
                </>
              )}
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            <Outlet />
          </main>

          <footer className="border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500 sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <span>© {new Date().getFullYear()} LConnect — Let&apos;s Connect</span>
              <div className="flex flex-wrap gap-4">
                <Link to="/legal/terms" className="hover:text-slate-800">Terms</Link>
                <Link to="/legal/privacy" className="hover:text-slate-800">Privacy</Link>
                <Link to="/legal/guidelines" className="hover:text-slate-800">Guidelines</Link>
                <Link to="/legal/disclaimer" className="hover:text-slate-800">Disclaimer</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
