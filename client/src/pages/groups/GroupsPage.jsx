import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Lock, Plus, Search, Users } from 'lucide-react';
import api from '../../services/api.js';
import { DEFAULT_GROUP_COVERS } from '../../constants/assets.js';
import { clearCached } from '../../services/queryCache.js';
import useCachedQuery from '../../hooks/useCachedQuery.js';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import Modal from '../../components/common/Modal.jsx';

const GROUP_CATEGORIES = [
  'MERN Stack', 'Java Programming', 'DevOps Community', 'Artificial Intelligence',
  'Data Structures & Algorithms', 'Competitive Programming', 'System Design',
  'Cybersecurity', 'Web Development', 'General Learning',
];

const emptyForm = () => ({
  name: '', description: '', category: GROUP_CATEGORIES[0], coverImage: DEFAULT_GROUP_COVERS[0].path, visibility: 'public',
});

export default function GroupsPage() {
  useDocumentTitle('Groups');
  const [tab, setTab] = useState('all');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);

  const fetcher = useCallback(async () => {
    const res = await api.get('/groups', { params: { search, mine: tab === 'mine' ? 'true' : undefined, limit: 24 } });
    return res.data?.data?.groups || [];
  }, [search, tab]);

  const { data, loading, error: loadError, setData } = useCachedQuery(`groups:${tab}:${search}`, fetcher);
  const groups = data || [];
  const valid = form.name.trim().length >= 3 && form.description.trim().length >= 10;

  const create = async (e) => {
    e.preventDefault();
    if (lock.current || !valid) return;
    lock.current = true;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/groups', { ...form, name: form.name.trim(), description: form.description.trim() });
      clearCached('groups:');
      if (res.data?.data?.group) setData((prev) => [res.data.data.group, ...(prev || [])]);
      setForm(emptyForm());
      setOpen(false);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not create this group.');
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Groups</h1>
          <p className="mt-1 text-sm text-slate-600">Join a group to learn and discuss topics with others.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary !py-2 !text-xs">
          <Plus className="h-4 w-4" />Create group
        </button>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-2.5">
        <div className="flex gap-1.5">
          {[{ id: 'all', label: 'Discover' }, { id: 'mine', label: 'My groups' }].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${tab === item.id ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSearch(input.trim()); }} className="relative min-w-[200px] max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search groups" className="input-field !py-1.5 pl-8 text-xs" />
        </form>
      </div>

      {loadError && <p className="text-sm text-rose-600">{loadError}</p>}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((n) => <div key={n} className="card h-56 animate-pulse bg-slate-100" />)}
        </div>
      ) : groups.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No groups found</p>
          <p className="mt-1 text-xs text-slate-500">Create the first group for this topic.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.id} to={`/lc/groups/${group.id}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="relative h-28 w-full overflow-hidden">
                <img src={group.coverImage || '/covers/mern.svg'} alt="" className="h-full w-full object-cover" />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                  {group.visibility === 'private' ? <><Lock className="h-3 w-3" /> Private</> : <><Globe className="h-3 w-3" /> Public</>}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-[11px] font-semibold text-brand-600">{group.category}</span>
                <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-brand-700">{group.name}</h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs text-slate-600">{group.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{group.memberCount}</span>
                  {group.membershipStatus === 'active' && <span className="font-semibold text-emerald-600">Joined</span>}
                  {group.membershipStatus === 'pending' && <span className="font-semibold text-amber-600">Waiting</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={open} title="Create a group" size="lg" onClose={() => setOpen(false)}>
        <form onSubmit={create} className="space-y-4">
          {error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{error}</p>}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Group name *</label>
            <input type="text" maxLength={80} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} disabled={submitting} placeholder="e.g. MERN Stack Learners" className="input-field" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Topic *</label>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} disabled={submitting} className="input-field">
                {GROUP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Who can join</label>
              <select value={form.visibility} onChange={(e) => setForm((p) => ({ ...p, visibility: e.target.value }))} disabled={submitting} className="input-field">
                <option value="public">Anyone can join</option>
                <option value="private">Owner or moderator approves</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">What is this group about? *</label>
            <textarea rows={3} maxLength={800} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} disabled={submitting} className="input-field resize-y" />
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-700">Cover picture</span>
            <div className="grid grid-cols-2 gap-2.5">
              {DEFAULT_GROUP_COVERS.map((cover) => (
                <button
                  key={cover.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, coverImage: cover.path }))}
                  className={`overflow-hidden rounded-xl border-2 transition ${form.coverImage === cover.path ? 'border-brand-600' : 'border-transparent opacity-80 hover:opacity-100'}`}
                >
                  <img src={cover.path} alt={cover.label} className="h-16 w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setOpen(false)} disabled={submitting} className="btn-secondary !py-2 !text-xs">Cancel</button>
            <LoadingButton type="submit" loading={submitting} loadingText="Creating..." disabled={!valid} className="btn-primary !py-2 !text-xs">Create group</LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
