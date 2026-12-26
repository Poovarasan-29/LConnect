export default function LearningCategoryChart({ categoryStats = [] }) {
  const maxEntries = Math.max(1, ...categoryStats.map((c) => c.entries));

  return (
    <div className="card p-5">
      <h2 className="text-sm font-bold text-slate-900">Category Breakdown</h2>
      <p className="text-xs text-slate-500 mb-4">Your logged topics and time spent</p>

      {categoryStats.length === 0 ? (
        <p className="text-xs text-slate-500 py-6 text-center">
          No learning entries yet. Log your first topic to see category analytics.
        </p>
      ) : (
        <ul className="space-y-3">
          {categoryStats.slice(0, 6).map((item) => {
            const pct = Math.max(6, Math.round((item.entries / maxEntries) * 100));
            return (
              <li key={item.category}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 truncate pr-2">{item.category}</span>
                  <span className="text-slate-500 shrink-0">
                    {item.entries} · {item.hours}h
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
