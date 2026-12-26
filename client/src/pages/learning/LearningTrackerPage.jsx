import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Clock,
  ExternalLink,
  Globe,
  Lock,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import api from '../../services/api.js';
import { LEARNING_CATEGORIES, getCurrentMonthString } from '../../constants/learning.js';
import LearningStatsCards from '../../components/learning/LearningStatsCards.jsx';
import LearningCalendar from '../../components/learning/LearningCalendar.jsx';
import LearningCategoryChart from '../../components/learning/LearningCategoryChart.jsx';
import LearningEntryModal from '../../components/learning/LearningEntryModal.jsx';

export default function LearningTrackerPage() {
  const [entries, setEntries] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [stats, setStats] = useState(null);
  const [calendar, setCalendar] = useState({ month: getCurrentMonthString(), days: [] });
  const [month, setMonth] = useState(getCurrentMonthString());
  const [filters, setFilters] = useState({ search: '', category: '', visibility: '', date: '' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');
  const [sharingId, setSharingId] = useState('');
  const deleteLockRef = useRef(false);
  const shareLockRef = useRef(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const fetchEntries = useCallback(async () => {
    const params = { page, limit: 8 };
    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.category) params.category = filters.category;
    if (filters.visibility) params.visibility = filters.visibility;
    if (filters.date) params.date = filters.date;

    const res = await api.get('/learning', { params });
    setEntries(res.data?.data?.entries || []);
    setMeta(res.data?.meta || { page: 1, totalPages: 1, total: 0 });
  }, [page, filters]);

  const fetchStats = useCallback(async () => {
    const res = await api.get('/learning/stats');
    setStats(res.data?.data?.stats || null);
  }, []);

  const fetchCalendar = useCallback(async () => {
    const res = await api.get('/learning/calendar', { params: { month } });
    setCalendar(res.data?.data?.calendar || { month, days: [] });
  }, [month]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([fetchEntries(), fetchStats(), fetchCalendar()]);
    } catch (error) {
      toast.error(error.friendlyMessage || 'Could not load learning tracker data.');
    } finally {
      setLoading(false);
    }
  }, [fetchEntries, fetchStats, fetchCalendar]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveEntry = async (payload) => {
    if (editingEntry?.id) {
      await api.put(`/learning/${editingEntry.id}`, payload);
      toast.success('Learning entry updated.');
    } else {
      await api.post('/learning', payload);
      toast.success('Learning entry logged!');
    }
    setEditingEntry(null);
    await Promise.all([fetchEntries(), fetchStats(), fetchCalendar()]);
  };

  const handleShareAsPost = async (entryId) => {
    if (shareLockRef.current) return;
    shareLockRef.current = true;
    setSharingId(entryId);
    try {
      await api.post(`/posts/from-learning/${entryId}`, { isAnonymous: false });
      toast.success('Shared to your Home Feed!');
      await fetchEntries();
    } catch (error) {
      toast.error(error.friendlyMessage || 'Could not share learning entry.');
    } finally {
      shareLockRef.current = false;
      setSharingId('');
    }
  };

  const handleDelete = async (entryId) => {
    if (deleteLockRef.current) return;
    if (!window.confirm('Delete this learning entry permanently?')) return;

    deleteLockRef.current = true;
    setDeletingId(entryId);
    try {
      await api.delete(`/learning/${entryId}`);
      toast.success('Learning entry deleted.');
      await Promise.all([fetchEntries(), fetchStats(), fetchCalendar()]);
    } catch (error) {
      toast.error(error.friendlyMessage || 'Could not delete entry.');
    } finally {
      deleteLockRef.current = false;
      setDeletingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Learning Tracker</h1>
          <p className="text-sm text-slate-600 mt-1">
            Build consistent habits by logging what you learn every day.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingEntry(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          Log Learning
        </button>
      </div>

      <LearningStatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          <div className="card p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => {
                  setFilters((p) => ({ ...p, search: e.target.value }));
                  setPage(1);
                }}
                placeholder="Search title or notes..."
                className="input-field pl-9"
              />
            </div>

            <select
              value={filters.category}
              onChange={(e) => {
                setFilters((p) => ({ ...p, category: e.target.value }));
                setPage(1);
              }}
              className="input-field !w-auto"
            >
              <option value="">All Categories</option>
              {LEARNING_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={filters.visibility}
              onChange={(e) => {
                setFilters((p) => ({ ...p, visibility: e.target.value }));
                setPage(1);
              }}
              className="input-field !w-auto"
            >
              <option value="">All Visibility</option>
              <option value="private">Private</option>
              <option value="public">Public</option>
            </select>
          </div>

          {loading ? (
            <div className="card p-8 text-center text-sm text-slate-500">Loading your learning log...</div>
          ) : entries.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-sm font-semibold text-slate-800">No learning entries found</p>
              <p className="text-xs text-slate-500 mt-1">
                Start your streak today by logging your first topic.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingEntry(null);
                  setModalOpen(true);
                }}
                className="btn-primary mt-4"
              >
                <Plus className="h-4 w-4" />
                Add First Entry
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <article key={entry.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                          {entry.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {entry.visibility === 'public' ? (
                            <>
                              <Globe className="h-3 w-3 text-emerald-600" />
                              Public
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3 text-slate-500" />
                              Private
                            </>
                          )}
                        </span>
                        <span className="text-xs text-slate-400">{entry.learningDate}</span>
                        {entry.timeSpentMinutes && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            {entry.timeSpentMinutes} min
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{entry.title}</h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={sharingId === entry.id || Boolean(entry.convertedPostId)}
                        onClick={() => handleShareAsPost(entry.id)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1 disabled:opacity-50"
                        title={entry.convertedPostId ? 'Already shared as a post' : 'Convert to public post'}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {entry.convertedPostId ? 'Shared' : sharingId === entry.id ? 'Sharing...' : 'Share'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEntry(entry);
                          setModalOpen(true);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                        aria-label="Edit learning entry"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === entry.id}
                        onClick={() => handleDelete(entry.id)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        aria-label="Delete learning entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {entry.description}
                  </p>

                  {entry.keyTakeaways && (
                    <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 border border-slate-200/60">
                      <span className="font-semibold text-slate-900">Key Takeaways: </span>
                      {entry.keyTakeaways}
                    </div>
                  )}

                  {entry.referenceUrls?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {entry.referenceUrls.map((url) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50/70 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span className="max-w-[200px] truncate">{url}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}

              {meta.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500">
                    Page {meta.page} of {meta.totalPages} ({meta.total} entries)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="btn-secondary !py-1.5 !px-3 !text-xs"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= meta.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="btn-secondary !py-1.5 !px-3 !text-xs"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <LearningCalendar
            month={month}
            days={calendar.days}
            selectedDate={filters.date}
            onChangeMonth={(nextMonth) => setMonth(nextMonth)}
            onSelectDate={(dateStr) => {
              setFilters((p) => ({ ...p, date: dateStr }));
              setPage(1);
            }}
          />
          <LearningCategoryChart categoryStats={stats?.categoryStats || []} />
        </aside>
      </div>

      <LearningEntryModal
        isOpen={modalOpen}
        initialEntry={editingEntry}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={handleSaveEntry}
      />
    </div>
  );
}
