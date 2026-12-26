import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Share2, UserCheck, UserPlus } from 'lucide-react';
import api from '../../services/api.js';
import Modal from '../common/Modal.jsx';

export default function ConnectionsModal({ open, userId, kind, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const followLock = useRef(false);

  useEffect(() => {
    if (!open || !userId || !kind) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/users/${userId}/${kind}`, { params: { limit: 100 } })
      .then((res) => active && setUsers(res.data?.data?.users || []))
      .catch((err) => active && setError(err.friendlyMessage || 'Could not load this list.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [open, userId, kind]);

  const toggleFollow = async (person) => {
    if (followLock.current || person.isSelf) return;
    followLock.current = true;
    setBusyId(person.id);
    try {
      const response = person.isFollowing
        ? await api.delete(`/users/${person.id}/follow`)
        : await api.post(`/users/${person.id}/follow`);
      setUsers((current) => current.map((user) => user.id === person.id ? {
        ...user,
        isFollowing: !user.isFollowing,
        followersCount: response.data?.data?.followersCount
          ?? Math.max(0, (user.followersCount || 0) + (user.isFollowing ? -1 : 1)),
      } : user));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update follow status.');
    } finally {
      followLock.current = false;
      setBusyId('');
    }
  };

  const sharePerson = async (person) => {
    const url = `${window.location.origin}/lc/users/${person.id}`;
    if (navigator.share) {
      await navigator.share({ title: person.fullName || person.name, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      setError('Could not copy the profile link.');
    }
  };

  return (
    <Modal
      open={open}
      title={kind === 'followers' ? 'Followers' : 'Following'}
      size="xl"
      onClose={onClose}
      panelClassName="flex h-[calc(100vh-2rem)] !max-h-[calc(100vh-2rem)] flex-col !overflow-hidden"
      contentClassName="min-h-0 flex-1 overflow-y-auto"
    >
      {error && <p className="mb-3 rounded-lg bg-rose-50 p-2 text-xs text-rose-600">{error}</p>}
      {loading ? (
        <p className="py-8 text-center text-xs text-slate-500">Loading...</p>
      ) : users.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">Nothing here yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {users.map((person) => (
            <li key={person.id} className="flex min-w-0 items-center gap-3 py-3">
              <Link to={person.isSelf ? '/lc/profile' : `/lc/users/${person.id}`} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-3">
                <img src={person.avatar || '/avatars/avatar-1.svg'} alt="" className="h-11 w-11 shrink-0 rounded-full" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">{person.fullName || person.name}</span>
              </Link>

              <div className="hidden shrink-0 items-center gap-4 text-xs text-slate-500 sm:flex">
                <span><strong className="text-slate-900">{person.followersCount || 0}</strong> followers</span>
                <span><strong className="text-slate-900">{person.followingCount || 0}</strong> following</span>
              </div>

              {!person.isSelf && (
                <button
                  type="button"
                  disabled={busyId === person.id}
                  onClick={() => toggleFollow(person)}
                  className={`${person.isFollowing ? 'btn-secondary' : 'btn-primary'} shrink-0 !px-3 !py-2 !text-xs`}
                >
                  {person.isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{person.isFollowing ? 'Following' : 'Follow'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => sharePerson(person)}
                aria-label={`Share ${person.fullName || person.name}`}
                title="Share"
                className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-brand-600"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
