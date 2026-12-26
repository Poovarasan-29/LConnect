import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../../components/auth/AuthShell.jsx';
import PasswordInput from '../../components/auth/PasswordInput.jsx';
import PasswordRules from '../../components/auth/PasswordRules.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { getPasswordError } from '../../utils/password.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateSignup = (values) => {
  const errors = {};
  const trimmedName = values.fullName.trim();
  const normalizedEmail = values.email.trim().toLowerCase();

  if (!trimmedName) errors.fullName = 'Full name is required.';
  else if (trimmedName.length < 2) errors.fullName = 'Full name must be at least 2 characters.';
  else if (trimmedName.length > 80) errors.fullName = 'Full name cannot exceed 80 characters.';

  if (!normalizedEmail) errors.email = 'Email address is required.';
  else if (!emailRegex.test(normalizedEmail)) errors.email = 'Enter a valid email address.';

  errors.password = getPasswordError(values.password);
  if (!errors.password) delete errors.password;

  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.';
  else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!/^\d{6}$/.test(values.otp)) {
    errors.otp = 'Enter the 6-digit verification code sent to your email.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must accept the policies to continue.';
  }

  return errors;
};

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const submittingRef = useRef(false);

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    otp: '',
    acceptedTerms: false,
  });
  const [touched, setTouched] = useState({});
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const clientErrors = validateSignup(values);
  const getError = (field) => serverErrors[field] || (touched[field] ? clientErrors[field] : '');

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setServerErrors((prev) => ({ ...prev, [name]: '' }));
    setFormError('');
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSendOtp = async () => {
    const normalizedEmail = values.email.trim().toLowerCase();
    setTouched((prev) => ({ ...prev, email: true }));
    if (!normalizedEmail || !emailRegex.test(normalizedEmail) || sendingOtp) return;

    setSendingOtp(true);
    setFormError('');
    setServerErrors((prev) => ({ ...prev, email: '', otp: '' }));
    try {
      await api.post('/auth/signup/send-otp', { email: normalizedEmail });
      setOtpSent(true);
      setValues((prev) => ({ ...prev, otp: '' }));
      toast.success('Verification code sent. Check your inbox.');
    } catch (error) {
      setFormError(error.friendlyMessage || 'Could not send the verification code.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
      otp: true,
      acceptedTerms: true,
    });

    const validationErrors = validateSignup(values);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setFormError('');
    setServerErrors({});

    try {
      await signup({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        otp: values.otp,
        acceptedTerms: values.acceptedTerms,
      });
      toast.success('Welcome to LConnect!');
      navigate('/app/home', { replace: true });
    } catch (error) {
      if (Array.isArray(error.details)) {
        const mapped = {};
        for (const item of error.details) {
          if (item.field) mapped[item.field] = item.message;
        }
        setServerErrors(mapped);
      }
      setFormError(error.friendlyMessage || 'Could not create your account.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking your daily learning and connect with fellow learners."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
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
          <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={values.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={submitting}
            placeholder="e.g., Poovarasan S"
            autoComplete="name"
            className={`input-field ${getError('fullName') ? '!border-rose-400 focus:!ring-rose-500/20' : ''}`}
          />
          {getError('fullName') && <p className="mt-1 text-xs text-rose-600">{getError('fullName')}</p>}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={(event) => {
              handleChange(event);
              setOtpSent(false);
              setValues((prev) => ({ ...prev, otp: '' }));
            }}
            onBlur={handleBlur}
            disabled={submitting || sendingOtp}
            placeholder="you@example.com"
            autoComplete="email"
            className={`input-field ${getError('email') ? '!border-rose-400 focus:!ring-rose-500/20' : ''}`}
          />
          {getError('email') && <p className="mt-1 text-xs text-rose-600">{getError('email')}</p>}
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={submitting || sendingOtp || Boolean(clientErrors.email)}
            className="mt-2 text-xs font-semibold text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            {sendingOtp ? 'Sending code...' : otpSent ? 'Resend verification code' : 'Send verification code'}
          </button>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={submitting}
            autoComplete="new-password"
            placeholder="8–16 characters"
            error={getError('password')}
          />
          {getError('password') && <p className="mt-1 text-xs text-rose-600">{getError('password')}</p>}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
            Confirm Password
          </label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={submitting}
            autoComplete="new-password"
            placeholder="Re-enter password"
            error={getError('confirmPassword')}
          />
          {getError('confirmPassword') && (
            <p className="mt-1 text-xs text-rose-600">{getError('confirmPassword')}</p>
          )}
          <PasswordRules password={values.password} confirmPassword={values.confirmPassword} />
        </div>

        <div>
          <label htmlFor="otp" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email Verification Code
          </label>
          <input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={values.otp}
            onChange={(event) => {
              event.target.value = event.target.value.replace(/\D/g, '').slice(0, 6);
              handleChange(event);
            }}
            onBlur={handleBlur}
            disabled={submitting || !otpSent}
            autoComplete="one-time-code"
            placeholder={otpSent ? '6-digit code' : 'Send a code first'}
            className={`input-field tracking-[0.35em] ${getError('otp') ? '!border-rose-400' : ''}`}
          />
          {getError('otp') && <p className="mt-1 text-xs text-rose-600">{getError('otp')}</p>}
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              name="acceptedTerms"
              checked={values.acceptedTerms}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={submitting}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>
              I agree to the{' '}
              <Link to="/legal/terms" className="font-medium text-brand-600 hover:underline">
                Terms and Conditions
              </Link>
              ,{' '}
              <Link to="/legal/privacy" className="font-medium text-brand-600 hover:underline">
                Privacy Policy
              </Link>
              , and{' '}
              <Link to="/legal/guidelines" className="font-medium text-brand-600 hover:underline">
                Community Guidelines
              </Link>
              .
            </span>
          </label>
          {getError('acceptedTerms') && (
            <p className="mt-1 text-xs text-rose-600">{getError('acceptedTerms')}</p>
          )}
        </div>

        <LoadingButton
          type="submit"
          loading={submitting}
          loadingText="Creating account..."
          className="btn-primary w-full"
        >
          Create Account
        </LoadingButton>
      </form>
    </AuthShell>
  );
}
