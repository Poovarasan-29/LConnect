import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserCheck, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function ExplorePage() {
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const lockRef = useRef(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { search, limit: 24 } });
      setUsers(res.data?.data?.users || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load learners.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleFollowToggle = async (targetUser) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setBusyId(targetUser.id);
    try {
      if (targetUser.isFollowing) {
        await api.delete(`/users/${targetUser.id}/follow`);
        setUsers((prev) =>
          prev.map((u) => (u.id === targetUser.id ? { ...u, isFollowing: false } : u))
        );
        toast.success(`Unfollowed ${targetUser.fullName}.`);
      } else {
        await api.post(`/users/${targetUser.id}/follow`);
        setUsers((prev) =>
          prev.map((u) => (u.id === targetUser.id ? { ...u, isFollowing: true } : u))
        );
        toast.success(`Following ${targetUser.fullName}!`);
      }
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update follow status.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Explore Learners</h1>
          <p className="text-sm text-slate-600 mt-1">
            Connect with developers and learners by name, skills, or interests.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
          }}
          className="relative w-full sm:w-72"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search React, Java, DevOps..."
            className="input-field pl-9"
          />
        </form>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm text-slate-500">Finding learners...</div>
      ) : users.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No learners match your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((learner) => (
            <div key={learner.id} className="card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <Link to={`/app/users/${learner.id}`} className="flex items-center gap-3 min-w-0">
                  <img
                    src={learner.avatar || '/avatars/avatar-1.svg'}
                    alt={learner.fullName}
                    className="h-11 w-11 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate hover:text-brand-600">
                      {learner.fullName}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Joined {new Date(learner.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </Link>

                {!learner.isSelf && (
                  <button
                    type="button"
                    disabled={busyId === learner.id}
                    onClick={() => handleFollowToggle(learner)}
                    className={
                      learner.isFollowing
                        ? 'btn-secondary !py-1.5 !px-2.5 !text-xs shrink-0'
                        : 'btn-primary !py-1.5 !px-2.5 !text-xs shrink-0'
                    }
                  >
                    {learner.isFollowing ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        Follow
                      </>
                    )}
                  </button>
                )}
              </div>

              {learner.bio && (
                <p className="mt-3 text-xs leading-relaxed text-slate-600 line-clamp-2">{learner.bio}</p>
              )}

              {learner.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {learner.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
