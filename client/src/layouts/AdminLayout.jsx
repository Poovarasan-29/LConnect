import { useRef, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FileText,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ScrollText,
  Settings,
  ShieldAlert,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const adminNavItems = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/posts', label: 'Posts & Guest Posts', icon: FileText },
  { to: '/admin/comments', label: 'Comments & Replies', icon: MessageSquare },
  { to: '/admin/groups', label: 'Groups', icon: UsersRound },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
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
      toast.success('Admin session ended.');
      navigate('/admin/login', { replace: true });
    } catch {
      toast.error('Failed to sign out.');
    } finally {
      logoutRef.current = false;
      setLoggingOut(false);
    }
  };

  const renderLinks = () => (
    <nav className="space-y-1">
      {adminNavItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/30'
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
            }`
          }
        >
          <Icon className="h-[18px] w-[18px]" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-slate-800 bg-slate-900 p-5 transition-transform duration-200 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">LConnect Admin</p>
              <p className="text-[11px] font-medium text-indigo-300">Command Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
            aria-label="Close admin navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {renderLinks()}
      </aside>

      <div className="flex min-h-screen">
        {/* Desktop Admin Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-800 lg:bg-slate-900 lg:px-4 lg:py-5 lg:sticky lg:top-0 lg:h-screen">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 px-2 mb-7">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-white">LConnect Admin</p>
              <p className="text-[11px] font-medium text-indigo-300">Restricted RBAC Portal</p>
            </div>
          </Link>

          <div className="flex-1">{renderLinks()}</div>

          <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3.5">
            <p className="text-xs font-semibold text-amber-300">Audited Operations</p>
            <p className="mt-1 text-xs text-slate-300/80 leading-relaxed">
              Account blocks, suspensions, deletions, and Guest identity reveals are immutably logged.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
                aria-label="Open admin navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-sm font-semibold text-white">Administration Dashboard</p>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Separate authorization boundary from user dashboard
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle className="!h-9 !w-9 !border-slate-700 !bg-slate-800 !text-slate-200 hover:!bg-slate-700" />
              {user && (
                <span className="hidden sm:inline text-xs font-medium text-slate-300">
                  {user.fullName}
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
