import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api.js';
import { ANONYMOUS_AVATAR } from '../../constants/assets.js';
import { REACTIONS, reactionEmoji } from '../../constants/reactions.js';
import Modal from '../common/Modal.jsx';
import UserChip from '../user/UserChip.jsx';

export default function ReactorsModal({ open, postId, initialSummary = {}, onClose }) {
  const [filter, setFilter] = useState('');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(initialSummary);
  const [loadedPostId, setLoadedPostId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || loadedPostId === postId) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    setSummary(initialSummary);
    api
      .get(`/posts/${postId}/reactions`)
      .then((res) => {
        if (!active) return;
        setItems(res.data?.data?.items || []);
        setSummary(res.data?.data?.summary || initialSummary);
        setLoadedPostId(postId);
      })
      .catch((err) => active && setError(err.friendlyMessage || 'Could not load reactions.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [open, postId, loadedPostId, initialSummary]);

  const visibleItems = useMemo(
    () => (filter ? items.filter((item) => item.reaction === filter) : items),
    [filter, items],
  );

  return (
    <Modal open={open} title="Reactions" onClose={onClose}>
      <div className="mb-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilter('')}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${!filter ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
        >
          All
        </button>
        {REACTIONS.filter((r) => summary[r.id] || filter === r.id).map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setFilter(r.id)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${filter === r.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {r.emoji} {summary[r.id] || 0}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {loading ? (
        <p className="py-4 text-center text-xs text-slate-500">Loading...</p>
      ) : visibleItems.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-500">No reactions yet.</p>
      ) : (
        <ul className="space-y-2.5">
          {visibleItems.map((item, index) => (
            <li key={`${item.id || index}`} className="flex items-center justify-between gap-2">
              {item.isAnonymous ? (
                <div className="flex min-w-0 items-center gap-2.5">
                  <img src={ANONYMOUS_AVATAR} alt="" className="h-8 w-8 rounded-full" />
                  <span className="truncate text-xs font-semibold text-slate-900">
                    {item.isOwner ? 'Guest (You)' : 'Guest'}
                  </span>
                </div>
              ) : (
                <UserChip user={item.user} size="sm" />
              )}
              <span className="text-base leading-none">{reactionEmoji(item.reaction)}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
