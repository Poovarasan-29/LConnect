import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import PasswordInput from '../../components/auth/PasswordInput.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const submittingRef = useRef(false);

  const [values, setValues] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!values.email.trim() || !values.password) {
      setFormError('Email and password are required.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setFormError('');

    try {
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        portal: 'admin',
      });
      toast.success('Admin session verified.');
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (error) {
      setFormError(error.friendlyMessage || 'Administrator authentication failed.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center px-4 py-10 text-slate-100">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-white">LConnect Admin</p>
            <p className="text-[11px] font-medium text-indigo-300">Restricted RBAC Portal</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-soft">
          <h1 className="text-xl font-bold tracking-tight text-white">Administrator Sign In</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Admin login attempts are recorded in the immutable audit log.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-300 mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                value={values.email}
                onChange={(e) => {
                  setValues((p) => ({ ...p, email: e.target.value }));
                  setFormError('');
                }}
                disabled={submitting}
                autoComplete="email"
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <PasswordInput
                id="admin-password"
                name="password"
                tone="dark"
                value={values.password}
                onChange={(e) => {
                  setValues((p) => ({ ...p, password: e.target.value }));
                  setFormError('');
                }}
                disabled={submitting}
                autoComplete="current-password"
              />
            </div>

            <LoadingButton
              type="submit"
              loading={submitting}
              loadingText="Verifying..."
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Sign In to Admin Console
            </LoadingButton>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Not an administrator?{' '}
          <Link to="/login" className="font-medium text-indigo-400 hover:text-indigo-300">
            Go to User Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
