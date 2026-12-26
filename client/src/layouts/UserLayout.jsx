import { useRef, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, LogOut, Menu, Settings, Sparkles, User, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const nav = [
  { to: '/lc/feed', label: 'Feed', icon: Sparkles }, { to: '/lc/learning', label: 'My Learning', icon: BookOpen },
  { to: '/lc/learners', label: 'Learners', icon: Users }, { to: '/lc/groups', label: 'Groups', icon: Users },
  { to: '/lc/notifications', label: 'Alerts', icon: Bell }, { to: '/lc/profile', label: 'Profile', icon: User },
];
export default function UserLayout() {
  const [open, setOpen] = useState(false); const [loggingOut, setLoggingOut] = useState(false); const lock = useRef(false); const { user, logout } = useAuth(); const navigate = useNavigate();
  const signOut = async () => { if (lock.current) return; lock.current = true; setLoggingOut(true); try { await logout(); navigate('/login', { replace: true }); } finally { lock.current = false; setLoggingOut(false); } };
  const links = (mobile = false) => <nav className={mobile ? 'space-y-1' : 'hidden h-full items-stretch md:flex'}>{nav.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => mobile ? `flex gap-3 rounded-xl px-3 py-3 text-sm ${isActive ? 'bg-brand-50 font-bold text-brand-700' : 'text-slate-600'}` : `flex min-w-[72px] flex-col items-center justify-center gap-1 border-b-2 px-3 text-[11px] font-semibold transition ${isActive ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-900'}`}><Icon className="h-5 w-5" /><span>{label}</span></NavLink>)}</nav>;
  return <div className="min-h-screen bg-slate-50 select-none">
    {open && <div className="fixed inset-0 z-40 bg-slate-950/50 md:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white p-5 transition-transform md:hidden ${open ? '' : '-translate-x-full'}`}><div className="mb-6 flex justify-between"><strong>LConnect</strong><button onClick={() => setOpen(false)}><X /></button></div>{links(true)}<NavLink to="/lc/settings" className="mt-2 flex gap-3 px-3 py-3 text-sm text-slate-600"><Settings className="h-5 w-5" />Settings</NavLink></aside>
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white/90 backdrop-blur"><div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-3 sm:px-6">
      <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button><Link to="/lc/feed" className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Sparkles className="h-5 w-5" /></span><span className="hidden font-bold sm:block">LConnect</span></Link>
      <div className="mx-auto h-full">{links()}</div><ThemeToggle className="!h-9 !w-9" /><Link to="/lc/settings" className="hidden rounded-lg p-2 text-slate-500 sm:block"><Settings className="h-5 w-5" /></Link><Link to="/lc/profile"><img src={user?.avatar || '/avatars/avatar-1.svg'} alt={user?.fullName || ''} className="h-9 w-9 rounded-full" /></Link><button onClick={signOut} disabled={loggingOut} className="rounded-lg p-2 text-slate-500" aria-label="Sign out"><LogOut className="h-5 w-5" /></button>
    </div></header>
    <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-[1440px] p-3 sm:p-5 lg:p-6"><Outlet /></main>
  </div>;
}
