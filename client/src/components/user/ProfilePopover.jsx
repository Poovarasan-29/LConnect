import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, UserCheck, UserPlus } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useOutsideClick from '../../hooks/useOutsideClick.js';

export default function ProfilePopover({ user, onClose, align = 'left' }) {
  const { user: me } = useAuth();
  const ref = useOutsideClick(onClose, true);
  const lock = useRef(false);
  const [details, setDetails] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    api
      .get(`/users/${user.id}`)
      .then((res) => active && setDetails(res.data?.data || null))
      .catch((err) => active && setNote(err.friendlyMessage || ''));
    return () => { active = false; };
  }, [user?.id]);

  if (!user?.id) return null;

  const isSelf = details?.isSelf ?? String(me?.id) === String(user.id);
  const followers = details?.stats?.followersCount;
  const following = details?.stats?.followingCount;

  const toggleFollow = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const res = details?.isFollowing
        ? await api.delete(`/users/${user.id}/follow`)
        : await api.post(`/users/${user.id}/follow`);
      setDetails((previous) => {
        const wasFollowing = Boolean(previous?.isFollowing);
        const previousCount = previous?.stats?.followersCount || 0;
        return {
          ...previous,
          isFollowing: !wasFollowing,
          stats: {
            ...previous?.stats,
            followersCount: res.data?.data?.followersCount ?? Math.max(0, previousCount + (wasFollowing ? -1 : 1)),
          },
        };
      });
    } catch (err) {
      setNote(err.friendlyMessage || 'Could not update.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <div
      ref={ref}
      className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} top-full z-40 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl`}
    >
      <div className="flex gap-3">
        <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-12 w-12 rounded-full" />
        <div className="min-w-0">
          <p className="truncate font-bold text-slate-900">{user.name || user.fullName}</p>
          {(user.bio || details?.user?.bio) && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{user.bio || details?.user?.bio}</p>
          )}
        </div>
      </div>

      <div className="mt-3 flex gap-5 text-xs text-slate-500">
        <span><strong className="text-slate-900">{followers ?? '—'}</strong> followers</span>
        <span><strong className="text-slate-900">{following ?? '—'}</strong> following</span>
      </div>

      {note && <p className="mt-2 text-[11px] text-rose-600">{note}</p>}

      <div className="mt-4 flex gap-2">
        {!isSelf && details && (
          <button
            type="button"
            disabled={busy}
            onClick={toggleFollow}
            className={`${details.isFollowing ? 'btn-secondary' : 'btn-primary'} flex-1 !py-2 !text-xs`}
          >
            {details.isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
            {details.isFollowing ? 'Following' : 'Follow'}
          </button>
        )}
        <Link
          to={isSelf ? '/lc/profile' : `/lc/users/${user.id}`}
          onClick={onClose}
          className="btn-secondary flex-1 !py-2 !text-xs"
        >
          View profile <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
