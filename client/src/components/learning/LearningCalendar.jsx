import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonthLabel, getTodayString, shiftMonth } from '../../constants/learning.js';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function LearningCalendar({
  month,
  days = [],
  selectedDate,
  onChangeMonth,
  onSelectDate,
}) {
  const [year, monthNum] = month.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, monthNum - 1, 1)).getUTCDay();
  const totalDays = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
  const todayStr = getTodayString();

  const dayMap = new Map(days.map((d) => [d.date, d]));

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day += 1) {
    const dateStr = `${month}-${String(day).padStart(2, '0')}`;
    cells.push({ day, dateStr, data: dayMap.get(dateStr) || null });
  }

  const getIntensity = (count) => {
    if (!count) return 'bg-slate-50 text-slate-600 hover:bg-slate-100';
    if (count === 1) return 'bg-brand-100 text-brand-800 hover:bg-brand-200';
    if (count === 2) return 'bg-brand-300 text-brand-950 hover:bg-brand-400';
    return 'bg-brand-600 text-white hover:bg-brand-700';
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Learning Calendar</h2>
          <p className="text-xs text-slate-500">{formatMonthLabel(month)}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(month, -1))}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(month, 1))}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center mb-1.5">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="text-[11px] font-semibold text-slate-400">
            {wd}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} />;
          const isSelected = selectedDate === cell.dateStr;
          const isToday = cell.dateStr === todayStr;
          const count = cell.data?.count || 0;

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => onSelectDate(isSelected ? '' : cell.dateStr)}
              title={
                count
                  ? `${cell.dateStr}: ${count} entr${count === 1 ? 'y' : 'ies'} (${cell.data.minutes} min)`
                  : cell.dateStr
              }
              className={`h-9 rounded-lg text-xs font-semibold transition ${getIntensity(count)} ${
                isSelected ? 'ring-2 ring-slate-900 ring-offset-1' : ''
              } ${isToday && !isSelected ? 'ring-1 ring-brand-500' : ''}`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
        <span>Click a day to filter history</span>
        {selectedDate && (
          <button
            type="button"
            onClick={() => onSelectDate('')}
            className="font-semibold text-brand-600 hover:underline"
          >
            Clear {selectedDate}
          </button>
        )}
      </div>
    </div>
  );
}
