import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Lock, Plus, Search, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { DEFAULT_GROUP_COVERS } from '../../constants/assets.js';
import LoadingButton from '../../components/common/LoadingButton.jsx';

const GROUP_CATEGORIES = [
  'MERN Stack',
  'Java Programming',
  'DevOps Community',
  'Artificial Intelligence',
  'Data Structures & Algorithms',
  'Competitive Programming',
  'System Design',
  'Cybersecurity',
  'Web Development',
  'General Learning',
];

export default function GroupsPage() {
  const [groups, setGroups] = useState([]);
  const [tab, setTab] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: GROUP_CATEGORIES[0],
    coverImage: DEFAULT_GROUP_COVERS[0].path,
    visibility: 'public',
  });

  const loadGroups = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/groups', {
        params: { search, mine: tab === 'mine' ? 'true' : undefined, limit: 24 },
      });
      setGroups(res.data?.data?.groups || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load groups.');
    } finally {
      setLoading(false);
    }
  }, [search, tab]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    if (form.name.trim().length < 3 || form.description.trim().length < 10) {
      toast.error('Enter a group name (3+ chars) and description (10+ chars).');
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.post('/groups', {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
      });
      toast.success('Group created!');
      setModalOpen(false);
      setForm({
        name: '',
        description: '',
        category: GROUP_CATEGORIES[0],
        coverImage: DEFAULT_GROUP_COVERS[0].path,
        visibility: 'public',
      });
      if (res.data?.data?.group) {
        setGroups((prev) => [res.data.data.group, ...prev]);
      }
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not create group.');
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Learning Communities</h1>
          <p className="text-sm text-slate-600 mt-1">
            Join public or private groups to discuss topics and learn together.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Create Group
        </button>
      </div>

      <div className="card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {[
            { id: 'all', label: 'Discover Groups' },
            { id: 'mine', label: 'My Groups' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === item.id ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
          }}
          className="relative flex-1 min-w-[200px] max-w-xs"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search groups..."
            className="input-field !py-1.5 pl-8 text-xs"
          />
        </form>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm text-slate-500">Loading communities...</div>
      ) : groups.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No groups found</p>
          <p className="text-xs text-slate-500 mt-1">Create the first learning community in this category.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link
              key={group.id}
              to={`/app/groups/${group.id}`}
              className="card overflow-hidden group transition hover:shadow-soft hover:-translate-y-0.5 flex flex-col"
            >
              <div className="relative h-28 w-full overflow-hidden">
                <img
                  src={group.coverImage || '/covers/mern.svg'}
                  alt={group.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                  {group.visibility === 'private' ? (
                    <>
                      <Lock className="h-3 w-3" /> Private
                    </>
                  ) : (
                    <>
                      <Globe className="h-3 w-3" /> Public
                    </>
                  )}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <span className="text-[11px] font-semibold text-brand-600">{group.category}</span>
                <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-brand-700">
                  {group.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 flex-1">{group.description}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {group.memberCount} member{group.memberCount === 1 ? '' : 's'}
                  </span>
                  {group.membershipStatus === 'active' && (
                    <span className="font-semibold text-emerald-600">Joined</span>
                  )}
                  {group.membershipStatus === 'pending' && (
                    <span className="font-semibold text-amber-600">Pending</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">Create Learning Group</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Group Name *</label>
                <input
                  type="text"
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  disabled={submitting}
                  placeholder="e.g., MERN Stack Developers"
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    disabled={submitting}
                    className="input-field"
                  >
                    {GROUP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Visibility</label>
                  <select
                    value={form.visibility}
                    onChange={(e) => setForm((p) => ({ ...p, visibility: e.target.value }))}
                    disabled={submitting}
                    className="input-field"
                  >
                    <option value="public">Public (anyone can join)</option>
                    <option value="private">Private (approval required)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description *</label>
                <textarea
                  rows={3}
                  maxLength={800}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  disabled={submitting}
                  placeholder="What will members learn and discuss in this group?"
                  className="input-field resize-y"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">Default Cover Art</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {DEFAULT_GROUP_COVERS.map((cover) => (
                    <button
                      key={cover.id}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, coverImage: cover.path }))}
                      className={`overflow-hidden rounded-xl border-2 transition ${
                        form.coverImage === cover.path ? 'border-brand-600' : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img src={cover.path} alt={cover.label} className="h-16 w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} disabled={submitting} className="btn-secondary">
                  Cancel
                </button>
                <LoadingButton type="submit" loading={submitting} loadingText="Creating..." className="btn-primary">
                  Create Group
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
