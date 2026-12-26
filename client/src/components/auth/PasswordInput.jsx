import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  onBlur,
  placeholder = 'Enter password',
  autoComplete = 'current-password',
  disabled = false,
  error = '',
  tone = 'light',
}) {
  const [visible, setVisible] = useState(false);
  const isDark = tone === 'dark';

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={
          isDark
            ? `w-full rounded-xl border bg-slate-950 px-3.5 py-2.5 pr-11 text-sm text-white placeholder:text-slate-500 transition focus:outline-none focus:ring-2 disabled:opacity-60 ${
                error
                  ? 'border-rose-500 focus:ring-rose-500/30'
                  : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/30'
              }`
            : `input-field pr-11 ${error ? '!border-rose-400 focus:!ring-rose-500/20' : ''}`
        }
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        disabled={disabled}
        className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 transition ${
          isDark
            ? 'text-slate-400 hover:text-slate-200'
            : 'text-slate-400 hover:text-slate-700'
        }`}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
