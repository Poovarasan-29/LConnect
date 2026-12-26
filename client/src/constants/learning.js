export const LEARNING_CATEGORIES = [
  'Web Development',
  'MERN Stack',
  'Java & Backend',
  'DSA & Algorithms',
  'DevOps & Cloud',
  'AI & Machine Learning',
  'Databases',
  'System Design',
  'Mobile Development',
  'Cybersecurity',
  'Other',
];

export const getTodayString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getCurrentMonthString = () => getTodayString().slice(0, 7);

export const shiftMonth = (monthStr, delta) => {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
};

export const formatMonthLabel = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return dt.toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
};
