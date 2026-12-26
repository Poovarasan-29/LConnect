import { useCallback, useRef, useState } from 'react';
import { Search, UserCheck, UserPlus } from 'lucide-react';
import api from '../../services/api.js';
import useCachedQuery from '../../hooks/useCachedQuery.js';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import UserChip from '../../components/user/UserChip.jsx';

export default function ExplorePage() {
  useDocumentTitle('Learners');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);

  const fetcher = useCallback(async () => {
    const res = await api.get('/users', { params: { search, limit: 24 } });
    return res.data?.data?.users || [];
  }, [search]);

  const { data, loading, error: loadError, setData } = useCachedQuery(`learners:${search}`, fetcher);
  const users = data || [];

  const toggleFollow = async (learner) => {
    if (lock.current) return;
    lock.current = true;
    setBusyId(learner.id);
    try {
      if (learner.isFollowing) await api.delete(`/users/${learner.id}/follow`);
      else await api.post(`/users/${learner.id}/follow`);
      setData((prev) => (prev || []).map((u) => (u.id === learner.id ? { ...u, isFollowing: !u.isFollowing } : u)));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update.');
    } finally {
      lock.current = false;
      setBusyId('');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Learners</h1>
          <p className="mt-1 text-sm text-slate-600">Find people by name, email, skills, or interests.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSearch(input.trim()); }} className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search learners" className="input-field pl-9" />
        </form>
      </div>

      {(error || loadError) && <p className="text-sm text-rose-600">{error || loadError}</p>}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((n) => <div key={n} className="card h-44 animate-pulse bg-slate-100" />)}
        </div>
      ) : users.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">No learners match this search yet.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {users.map((learner) => (
            <article key={learner.id} className="card flex flex-col p-4">
              <UserChip user={learner} size="lg" subtitle={learner.bio || 'Learning on LConnect'} />
              {learner.skills?.length > 0 && (
                <div className="my-3 flex flex-wrap gap-1">
                  {learner.skills.slice(0, 3).map((skill) => (
                    <span key={skill} className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{skill}</span>
                  ))}
                </div>
              )}
              <button
                type="button"
                disabled={busyId === learner.id}
                onClick={() => toggleFollow(learner)}
                className={`${learner.isFollowing ? 'btn-secondary' : 'btn-primary'} mt-auto w-full !py-2 !text-xs`}
              >
                {learner.isFollowing ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                {learner.isFollowing ? 'Following' : 'Follow'}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
