import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell.jsx';
import PasswordInput from '../../components/auth/PasswordInput.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const submittingRef = useRef(false);

  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const errors = {};
  if (!values.email.trim()) errors.email = 'Email address is required.';
  else if (!emailRegex.test(values.email.trim().toLowerCase())) errors.email = 'Enter a valid email address.';
  if (!values.password) errors.password = 'Password is required.';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setTouched({ email: true, password: true });
    if (Object.keys(errors).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    setFormError('');

    try {
      const user = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        portal: 'user',
      });
      toast.success(`Welcome back, ${user.fullName}!`);
      const redirectTo =
        location.state?.from || (user.role === 'admin' ? '/admin/dashboard' : '/app/home');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(error.friendlyMessage || 'Invalid email or password.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your daily learning streak."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {formError}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            onBlur={() => setTouched((p) => ({ ...p, email: true }))}
            disabled={submitting}
            placeholder="you@example.com"
            autoComplete="email"
            className={`input-field ${touched.email && errors.email ? '!border-rose-400' : ''}`}
          />
          {touched.email && errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-600 hover:text-brand-700"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            onBlur={() => setTouched((p) => ({ ...p, password: true }))}
            disabled={submitting}
            autoComplete="current-password"
            error={touched.password ? errors.password : ''}
          />
          {touched.password && errors.password && (
            <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
          )}
        </div>

        <LoadingButton
          type="submit"
          loading={submitting}
          loadingText="Signing in..."
          className="btn-primary w-full"
        >
          Sign In
        </LoadingButton>
      </form>
    </AuthShell>
  );
}
