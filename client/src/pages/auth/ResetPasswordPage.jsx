import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell.jsx';
import PasswordInput from '../../components/auth/PasswordInput.jsx';
import PasswordRules from '../../components/auth/PasswordRules.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import api from '../../services/api.js';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const submittingRef = useRef(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordError = !password
    ? 'New password is required.'
    : password.length < 8 || password.length > 16
      ? 'Password must be between 8 and 16 characters.'
      : '';
  const confirmError = !confirmPassword
    ? 'Confirm your new password.'
    : confirmPassword !== password
      ? 'Passwords do not match.'
      : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setTouched({ password: true, confirmPassword: true });
    if (!token) {
      setFormError('Password reset token is missing. Please use the link from your email.');
      return;
    }
    if (passwordError || confirmError) return;

    submittingRef.current = true;
    setSubmitting(true);
    setFormError('');

    try {
      await api.post('/auth/reset-password', { token, password, confirmPassword });
      toast.success('Password reset successful! Please sign in.');
      navigate('/login', { replace: true });
    } catch (error) {
      setFormError(error.friendlyMessage || 'Could not reset password. The link may have expired.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="All existing sessions will be signed out after your password is updated."
      footer={
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Back to Sign In
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {!token && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
            No reset token found in this URL. Request a fresh link from{' '}
            <Link to="/forgot-password" className="font-semibold underline">
              Forgot Password
            </Link>
            .
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {formError}
          </div>
        )}

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
            New Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFormError('');
            }}
            onBlur={() => setTouched((p) => ({ ...p, password: true }))}
            disabled={submitting || !token}
            autoComplete="new-password"
            placeholder="8–16 characters"
            error={touched.password ? passwordError : ''}
          />
          {touched.password && passwordError && (
            <p className="mt-1 text-xs text-rose-600">{passwordError}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
            Confirm New Password
          </label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setFormError('');
            }}
            onBlur={() => setTouched((p) => ({ ...p, confirmPassword: true }))}
            disabled={submitting || !token}
            autoComplete="new-password"
            placeholder="Re-enter password"
            error={touched.confirmPassword ? confirmError : ''}
          />
          {touched.confirmPassword && confirmError && (
            <p className="mt-1 text-xs text-rose-600">{confirmError}</p>
          )}
          <PasswordRules password={password} confirmPassword={confirmPassword} />
        </div>

        <LoadingButton
          type="submit"
          loading={submitting}
          disabled={!token}
          loadingText="Updating password..."
          className="btn-primary w-full"
        >
          Reset Password
        </LoadingButton>
      </form>
    </AuthShell>
  );
}
