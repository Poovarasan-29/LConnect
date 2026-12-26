import { CheckCircle2, Circle } from 'lucide-react';
import { passwordChecks } from '../../utils/password.js';

export default function PasswordRules({ password = '', confirmPassword = null }) {
  const checks = passwordChecks(password);
  const rules = [
    { label: '8–16 characters', valid: checks.minLength && checks.maxLength },
    { label: 'At least one alphabetic letter', valid: checks.letter },
    { label: 'At least one number', valid: checks.number },
    { label: 'At least one allowed special character', valid: checks.special },
    { label: 'Only supported characters (no spaces)', valid: checks.allowedCharacters },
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
