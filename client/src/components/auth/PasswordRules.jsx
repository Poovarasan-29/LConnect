import { CheckCircle2, Circle } from 'lucide-react';

export default function PasswordRules({ password = '', confirmPassword = null }) {
  const len = password.length;
  const rules = [
    { label: 'At least 8 characters', valid: len >= 8 },
    { label: 'At most 16 characters', valid: len > 0 && len <= 16 },
  ];

  if (confirmPassword !== null) {
    rules.push({
      label: 'Matches confirm password',
      valid: Boolean(confirmPassword) && password === confirmPassword,
    });
  }

  return (
    <ul className="mt-2 space-y-1">
      {rules.map(({ label, valid }) => (
        <li
          key={label}
          className={`flex items-center gap-1.5 text-xs ${
            valid ? 'text-emerald-600' : 'text-slate-500'
          }`}
        >
          {valid ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Circle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
