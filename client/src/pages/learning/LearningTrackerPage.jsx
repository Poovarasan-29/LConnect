import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, ExternalLink, Globe, Lock, Pencil, Plus, Search, Share2, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { LEARNING_CATEGORIES, getCurrentMonthString } from '../../constants/learning.js';
import { getCached, setCached } from '../../services/queryCache.js';
import { formatDate } from '../../utils/format.js';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import LearningStatsCards from '../../components/learning/LearningStatsCards.jsx';
import LearningCalendar from '../../components/learning/LearningCalendar.jsx';
import LearningCategoryChart from '../../components/learning/LearningCategoryChart.jsx';
import LearningEntryModal from '../../components/learning/LearningEntryModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ExpandableText from '../../components/common/ExpandableText.jsx';

export default function LearningTrackerPage() {
  useDocumentTitle('My Learning');
  const cached = getCached('learning:data');

  const [entries, setEntries] = useState(cached?.entries || []);
  const [meta, setMeta] = useState(cached?.meta || { page: 1, totalPages: 1, total: 0 });
  const [stats, setStats] = useState(cached?.stats || null);
  const [calendar, setCalendar] = useState(cached?.calendar || { month: getCurrentMonthString(), days: [] });
  const [month, setMonth] = useState(getCurrentMonthString());
  const [filters, setFilters] = useState({ search: '', category: '', visibility: '', date: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [sharingId, setSharingId] = useState('');
  const shareLock = useRef(false);

  const fetchEntries = useCallback(async () => {
    const params = { page, limit: 8 };
    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.category) params.category = filters.category;
    if (filters.visibility) params.visibility = filters.visibility;
    if (filters.date) params.date = filters.date;
    const res = await api.get('/learning', { params });
    return { entries: res.data?.data?.entries || [], meta: res.data?.meta || { page: 1, totalPages: 1, total: 0 } };
  }, [page, filters]);

  const loadAll = useCallback(async () => {
    try {
      const [entryResult, statsRes, calendarRes] = await Promise.all([
        fetchEntries(),
        api.get('/learning/stats'),
        api.get('/learning/calendar', { params: { month } }),
      ]);
      const nextStats = statsRes.data?.data?.stats || null;
      const nextCalendar = calendarRes.data?.data?.calendar || { month, days: [] };
      setEntries(entryResult.entries);
      setMeta(entryResult.meta);
      setStats(nextStats);
      setCalendar(nextCalendar);
      setCached('learning:data', { ...entryResult, stats: nextStats, calendar: nextCalendar });
      setError('');
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load your learning log.');
    } finally {
      setLoading(false);
    }
  }, [fetchEntries, month]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const saveEntry = async (payload) => {
    if (editingEntry?.id) await api.put(`/learning/${editingEntry.id}`, payload);
    else await api.post('/learning', payload);
    setEditingEntry(null);
    await loadAll();
  };

  const shareAsPost = async (entryId) => {
    if (shareLock.current) return;
    shareLock.current = true;
    setSharingId(entryId);
    try {
      await api.post(`/posts/from-learning/${entryId}`, { isAnonymous: false });
      await loadAll();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not share this entry.');
    } finally {
      shareLock.current = false;
      setSharingId('');
    }
  };

  const removeEntry = async (entryId) => {
    try {
      await api.delete(`/learning/${entryId}`);
      await loadAll();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not delete this entry.');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">My Learning</h1>
          <p className="mt-1 text-sm text-slate-600">Keep track of what you learn each day.</p>
        </div>
        <button type="button" onClick={() => { setEditingEntry(null); setModalOpen(true); }} className="btn-primary !py-2 !text-xs">
          <Plus className="h-4 w-4" />Log learning
        </button>
      </div>

      <LearningStatsCards stats={stats} />

      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="card flex flex-wrap items-center gap-3 p-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => { setFilters((p) => ({ ...p, search: e.target.value })); setPage(1); }}
                placeholder="Search your notes"
                className="input-field !py-2 pl-9 text-xs"
              />
            </div>
            <select value={filters.category} onChange={(e) => { setFilters((p) => ({ ...p, category: e.target.value })); setPage(1); }} className="input-field !w-auto !py-2 text-xs">
              <option value="">All topics</option>
              {LEARNING_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select value={filters.visibility} onChange={(e) => { setFilters((p) => ({ ...p, visibility: e.target.value })); setPage(1); }} className="input-field !w-auto !py-2 text-xs">
              <option value="">Everything</option>
              <option value="private">Only me</option>
              <option value="connections">Followers &amp; following</option>
              <option value="public">Everyone</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-3">{[0, 1, 2].map((n) => <div key={n} className="card h-32 animate-pulse bg-slate-100" />)}</div>
          ) : entries.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-sm font-semibold text-slate-800">Nothing logged yet</p>
              <p className="mt-1 text-xs text-slate-500">Add your first topic and start a streak today.</p>
              <button type="button" onClick={() => { setEditingEntry(null); setModalOpen(true); }} className="btn-primary mt-4 !py-2 !text-xs">
                <Plus className="h-4 w-4" />Add first entry
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <article key={entry.id} className="card p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">{entry.category}</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {entry.visibility === 'public' ? <><Globe className="h-3 w-3 text-emerald-600" />Everyone</> : entry.visibility === 'connections' ? <>Followers &amp; following</> : <><Lock className="h-3 w-3 text-slate-500" />Only me</>}
                        </span>
                        <span className="text-xs text-slate-400">{formatDate(entry.learningDate)}</span>
                        {entry.timeSpentMinutes && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" />{entry.timeSpentMinutes} min</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{entry.title}</h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={sharingId === entry.id || Boolean(entry.convertedPostId)}
                        onClick={() => shareAsPost(entry.id)}
                        title={entry.convertedPostId ? 'Already shared' : 'Share to the feed'}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{entry.convertedPostId ? 'Shared' : sharingId === entry.id ? 'Sharing...' : 'Share'}</span>
                      </button>
                      <button type="button" onClick={() => { setEditingEntry(entry); setModalOpen(true); }} aria-label="Edit entry" className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setPendingDelete(entry.id)} aria-label="Delete entry" className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <ExpandableText text={entry.description} maxHeight={360} className="mt-2.5 text-sm leading-relaxed text-slate-700" />

                  {entry.keyTakeaways && (
                    <div className="mt-3 rounded-xl border border-slate-200/60 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">What I took away: </span>{entry.keyTakeaways}
                    </div>
                  )}

                  {entry.referenceUrls?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {entry.referenceUrls.map((url) => (
                        <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-brand-50/70 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100">
                          <ExternalLink className="h-3 w-3" />
                          <span className="max-w-[200px] truncate">{url}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}

              {meta.totalPages > 1 && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-500">Page {meta.page} of {meta.totalPages}</span>
                  <div className="flex gap-2">
                    <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary !py-1.5 !px-3 !text-xs">Previous</button>
                    <button type="button" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary !py-1.5 !px-3 !text-xs">Next</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <LearningCalendar
            month={month}
            days={calendar.days}
            selectedDate={filters.date}
            onChangeMonth={setMonth}
            onSelectDate={(dateStr) => { setFilters((p) => ({ ...p, date: dateStr })); setPage(1); }}
          />
          <LearningCategoryChart categoryStats={stats?.categoryStats || []} />
        </aside>
      </div>

      <LearningEntryModal
        isOpen={modalOpen}
        initialEntry={editingEntry}
        onClose={() => { setModalOpen(false); setEditingEntry(null); }}
        onSave={saveEntry}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete entry"
        message="This learning entry will be removed permanently. This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => removeEntry(pendingDelete)}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
