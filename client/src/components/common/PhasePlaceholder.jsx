import { CheckCircle2, Clock } from 'lucide-react';

export default function PhasePlaceholder({ title, description, phase, highlights = [], tone = 'light' }) {
  const isDark = tone === 'dark';

  return (
    <div
      className={
        isDark
          ? 'rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 text-slate-100'
          : 'card p-6 sm:p-8'
      }
    >
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span
          className={
            isDark
              ? 'inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300 border border-indigo-400/20'
              : 'inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 border border-brand-200/70'
          }
        >
          <Clock className="h-3.5 w-3.5" />
          Scheduled for Phase {phase}
        </span>
      </div>

      <h1 className={`text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
        {title}
      </h1>
      <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
        {description}
      </p>

      {highlights.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {highlights.map((item) => (
            <li
              key={item}
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
                isDark
                  ? 'border-slate-800 bg-slate-950/60 text-slate-300'
                  : 'border-slate-200/80 bg-slate-50 text-slate-700'
              }`}
            >
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${isDark ? 'text-indigo-400' : 'text-brand-600'}`}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
