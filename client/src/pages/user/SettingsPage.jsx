import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const logoutRef = useRef(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (logoutRef.current) return;
    logoutRef.current = true;
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Signed out successfully.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Failed to sign out cleanly. Please try again.');
    } finally {
      logoutRef.current = false;
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-center gap-4">
          <img
            src={user?.avatar || '/avatars/avatar-1.svg'}
            alt={user?.fullName || 'User avatar'}
            className="h-14 w-14 rounded-full ring-2 ring-slate-100"
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900">{user?.fullName}</h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">Account Status</dt>
            <dd className="mt-1 font-semibold capitalize text-emerald-700">{user?.status}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">Terms Version Accepted</dt>
            <dd className="mt-1 font-semibold text-slate-900">{user?.termsVersion || '1.0.0'}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">Accepted On</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {user?.termsAcceptedAt ? new Date(user.termsAcceptedAt).toLocaleDateString() : '—'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Session Security</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Your session is protected by an HttpOnly JWT cookie and CSRF verification.
            </p>
          </div>
        </div>

        <LoadingButton
          onClick={handleLogout}
          loading={loggingOut}
          loadingText="Signing out..."
          className="btn-secondary !text-rose-600 hover:!bg-rose-50 !border-rose-200"
        >
          <LogOut className="h-4 w-4 inline mr-1" />
          Sign Out
        </LoadingButton>
      </div>
    </div>
  );
}
