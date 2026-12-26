import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import AuthShell from '../../components/auth/AuthShell.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import api from '../../services/api.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const submittingRef = useRef(false);
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const emailError = !email.trim()
    ? 'Email address is required.'
    : !emailRegex.test(email.trim().toLowerCase())
      ? 'Enter a valid email address.'
      : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setTouched(true);
    if (emailError) return;

    submittingRef.current = true;
    setSubmitting(true);
    setErrorMsg('');

    try {
      await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      setSubmitted(true);
    } catch (error) {
      setErrorMsg(error.friendlyMessage || 'Could not process your request right now.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your registered email and we'll send a 15-minute reset link if an account exists."
      footer={
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Back to Sign In
        </Link>
      }
    >
      {submitted ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            <div>
              <p className="font-semibold">Check your inbox</p>
              <p className="mt-1 text-emerald-700">
                If an active account matches that email address, we sent a password reset link.
                The link expires in 15 minutes and can only be used once.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {errorMsg}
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
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorMsg('');
              }}
              onBlur={() => setTouched(true)}
              disabled={submitting}
              placeholder="you@example.com"
              autoComplete="email"
              className={`input-field ${touched && emailError ? '!border-rose-400' : ''}`}
            />
            {touched && emailError && <p className="mt-1 text-xs text-rose-600">{emailError}</p>}
          </div>

          <LoadingButton
            type="submit"
            loading={submitting}
            loadingText="Sending reset link..."
            className="btn-primary w-full"
          >
            Send Reset Link
          </LoadingButton>
        </form>
      )}
    </AuthShell>
  );
}
