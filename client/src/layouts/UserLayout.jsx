import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, LogOut, Menu, MoreHorizontal, Settings, Sparkles, UsersRound, Boxes, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import SettingsModal from '../components/user/SettingsModal.jsx';
import useOutsideClick from '../hooks/useOutsideClick.js';

const NAV = [
  { to: '/lc/feed', label: 'Feed', icon: Sparkles },
  { to: '/lc/learning', label: 'My Learning', icon: BookOpen },
  { to: '/lc/learners', label: 'Learners', icon: UsersRound },
  { to: '/lc/groups', label: 'Groups', icon: Boxes },
  { to: '/lc/notifications', label: 'Notifications', icon: Bell },
];

export default function UserLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const lock = useRef(false);
  const menuRef = useOutsideClick(() => setMenu(false), menu);

  useEffect(() => { if (drawer) setMenu(false); }, [drawer]);

  const signOut = async () => {
    if (lock.current) return;
    lock.current = true;
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      lock.current = false;
    }
  };

  const desktopLink = ({ isActive }) =>
    `flex h-full min-w-[66px] flex-col items-center justify-center gap-0.5 border-b-2 px-2.5 text-[11px] font-semibold transition ${
      isActive ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-900'
    }`;

  const mobileLink = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
      isActive ? 'bg-brand-50 font-bold text-brand-700' : 'text-slate-600'
    }`;

  return (
    <div className="min-h-screen select-none bg-slate-50">
      {drawer && <div className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={() => setDrawer(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white p-5 transition-transform lg:hidden ${drawer ? '' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between">
          <span className="font-bold text-slate-900">LConnect</span>
          <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav className="space-y-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setDrawer(false)} className={mobileLink}>
              <Icon className="h-5 w-5" />{label}
            </NavLink>
          ))}
          <NavLink to="/lc/profile" onClick={() => setDrawer(false)} className={mobileLink}>
            <img src={user?.avatar || '/avatars/avatar-1.svg'} alt="" className="h-5 w-5 rounded-full" />Profile
          </NavLink>
          <button type="button" onClick={() => { setDrawer(false); setSettings(true); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600">
            <Settings className="h-5 w-5" />Settings
          </button>
          <button type="button" onClick={() => { setDrawer(false); setConfirmSignOut(true); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-rose-600">
            <LogOut className="h-5 w-5" />Sign out
          </button>
        </nav>
      </aside>

      <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-3 sm:px-5">
          <button type="button" className="rounded-lg p-2 lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/lc/feed" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Sparkles className="h-4 w-4" /></span>
            <span className="hidden leading-none sm:block">
              <span className="block text-sm font-bold text-slate-900">LConnect</span>
              <span className="block text-[9px] font-medium tracking-wide text-slate-400">Let&apos;s Connect</span>
            </span>
          </Link>

          <div className="ml-auto flex h-full items-center gap-1.5">
            <nav className="hidden h-full items-stretch lg:flex">
              {NAV.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={desktopLink}>
                  <Icon className="h-[18px] w-[18px]" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <span className="mx-1 hidden h-6 w-px bg-slate-200 lg:block" />

            <div className="relative flex shrink-0 items-center" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenu((v) => !v)}
                aria-label="Open profile menu"
                aria-expanded={menu}
                className="rounded-full p-0.5 hover:ring-2 hover:ring-slate-200"
              >
                <img src={user?.avatar || '/avatars/avatar-1.svg'} alt="" className="h-8 w-8 rounded-full" />
              </button>
              {menu && (
                <div className="absolute right-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                  <Link to="/lc/profile" onClick={() => setMenu(false)} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
                    <img src={user?.avatar || '/avatars/avatar-1.svg'} alt="" className="h-4 w-4 rounded-full" />Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => { setMenu(false); setSettings(true); }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4" />Settings
                  </button>
                  <div className="my-1 h-px bg-slate-200" />
                  <button
                    type="button"
                    onClick={() => { setMenu(false); setConfirmSignOut(true); }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />Sign out
                  </button>
                </div>
              )}
            </div>

            <ThemeToggle className="!h-8 !w-8" />
          </div>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100vh-3.5rem)] w-full max-w-[1440px] px-3 py-4 sm:px-5 lg:px-6">
        <Outlet />
      </main>

      <SettingsModal open={settings} onClose={() => setSettings(false)} />
      <ConfirmDialog
        open={confirmSignOut}
        title="Sign out"
        message="You will need to sign in again to continue using LConnect."
        confirmLabel="Sign out"
        onConfirm={signOut}
        onClose={() => setConfirmSignOut(false)}
      />
    </div>
  );
}
