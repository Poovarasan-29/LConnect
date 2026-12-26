import { CalendarDays, Clock, Flame, Trophy } from 'lucide-react';

export default function LearningStatsCards({ stats }) {
  const cards = [
    {
      label: 'Current Streak',
      value: `${stats?.currentStreak ?? 0}d`,
      sub: 'Consecutive days',
      icon: Flame,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Longest Streak',
      value: `${stats?.longestStreak ?? 0}d`,
      sub: 'All-time best',
      icon: Trophy,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Total Learning Days',
      value: stats?.totalLearningDays ?? 0,
      sub: `${stats?.totalEntries ?? 0} total entries`,
      icon: CalendarDays,
      color: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Total Hours',
      value: `${stats?.totalHours ?? 0}h`,
      sub: `Week: ${stats?.weekly?.hours ?? 0}h · Month: ${stats?.monthly?.hours ?? 0}h`,
      icon: Clock,
      color: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, sub, icon: Icon, color }) => (
        <div key={label} className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{label}</span>
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-[18px] w-[18px]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{sub}</p>
        </div>
      ))}
    </div>
  );
}
