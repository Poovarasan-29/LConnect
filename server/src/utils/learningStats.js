const DAY_MS = 24 * 60 * 60 * 1000;

const toUtcDayMs = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const getTodayDateString = (now = new Date()) => {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const computeStreaks = (dateStrings = [], todayStr = getTodayDateString()) => {
  const uniqueDays = Array.from(new Set(dateStrings.filter(Boolean))).sort();
  if (uniqueDays.length === 0) {
    return {
      totalLearningDays: 0,
      currentStreak: 0,
      longestStreak: 0,
    };
  }

  let longestStreak = 1;
  let running = 1;

  for (let i = 1; i < uniqueDays.length; i += 1) {
    const diff = toUtcDayMs(uniqueDays[i]) - toUtcDayMs(uniqueDays[i - 1]);
    if (diff === DAY_MS) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else if (diff > DAY_MS) {
      running = 1;
    }
  }

  const todayMs = toUtcDayMs(todayStr);
  const lastMs = toUtcDayMs(uniqueDays[uniqueDays.length - 1]);
  const gapFromToday = todayMs - lastMs;

  // Current streak stays alive if the user logged today or yesterday.
  let currentStreak = 0;
  if (gapFromToday <= DAY_MS && gapFromToday >= -DAY_MS) {
    currentStreak = 1;
    for (let i = uniqueDays.length - 2; i >= 0; i -= 1) {
      const diff = toUtcDayMs(uniqueDays[i + 1]) - toUtcDayMs(uniqueDays[i]);
      if (diff === DAY_MS) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    totalLearningDays: uniqueDays.length,
    currentStreak,
    longestStreak,
  };
};

export const computeLearningStats = (entries = [], now = new Date()) => {
  const todayStr = getTodayDateString(now);
  const todayMs = toUtcDayMs(todayStr);
  const weekCutoffMs = todayMs - 6 * DAY_MS;
  const monthPrefix = todayStr.slice(0, 7);

  let totalMinutes = 0;
  let weeklyEntries = 0;
  let weeklyMinutes = 0;
  let monthlyEntries = 0;
  let monthlyMinutes = 0;
  let publicEntries = 0;
  let privateEntries = 0;

  const categoryMap = new Map();
  const dates = [];

  for (const entry of entries) {
    const minutes = Number(entry.timeSpentMinutes) || 0;
    const entryMs = toUtcDayMs(entry.learningDate);
    dates.push(entry.learningDate);

    totalMinutes += minutes;
    if (entry.visibility === 'public') publicEntries += 1;
    else privateEntries += 1;

    if (entryMs >= weekCutoffMs && entryMs <= todayMs) {
      weeklyEntries += 1;
      weeklyMinutes += minutes;
    }

    if (entry.learningDate.startsWith(monthPrefix)) {
      monthlyEntries += 1;
      monthlyMinutes += minutes;
    }

    const existing = categoryMap.get(entry.category) || {
      category: entry.category,
      entries: 0,
      minutes: 0,
    };
    existing.entries += 1;
    existing.minutes += minutes;
    categoryMap.set(entry.category, existing);
  }

  const streaks = computeStreaks(dates, todayStr);
  const categoryStats = Array.from(categoryMap.values())
    .map((item) => ({
      ...item,
      hours: Number((item.minutes / 60).toFixed(1)),
    }))
    .sort((a, b) => b.entries - a.entries || b.minutes - a.minutes);

  return {
    totalEntries: entries.length,
    publicEntries,
    privateEntries,
    totalLearningDays: streaks.totalLearningDays,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    totalMinutes,
    totalHours: Number((totalMinutes / 60).toFixed(1)),
    weekly: {
      entries: weeklyEntries,
      minutes: weeklyMinutes,
      hours: Number((weeklyMinutes / 60).toFixed(1)),
    },
    monthly: {
      month: monthPrefix,
      entries: monthlyEntries,
      minutes: monthlyMinutes,
      hours: Number((monthlyMinutes / 60).toFixed(1)),
    },
    categoryStats,
  };
};
