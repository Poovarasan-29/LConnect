import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import api from '../../services/api.js';
import { ANONYMOUS_AVATAR } from '../../constants/assets.js';
import { clearCached } from '../../services/queryCache.js';
import useCachedQuery from '../../hooks/useCachedQuery.js';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import { formatDateTime } from '../../utils/format.js';

export default function NotificationsPage() {
  useDocumentTitle('Notifications');
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const lock = useRef(false);

  const fetcher = useCallback(async () => {
    const res = await api.get('/notifications', { params: { page: 1, limit: 30 } });
    return {
      notifications: res.data?.data?.notifications || [],
      unreadCount: res.data?.data?.unreadCount ?? 0,
    };
  }, []);

  const { data, loading, error: loadError, setData } = useCachedQuery('notifications', fetcher);
  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const markRead = async (id) => {
    if (lock.current) return;
    lock.current = true;
    try {
      const res = await api.put(`/notifications/${id}/read`);
      setData((prev) => ({
        notifications: (prev?.notifications || []).map((n) => (n.id === id ? { ...n, isRead: true } : n)),
        unreadCount: res.data?.data?.unreadCount ?? Math.max(0, (prev?.unreadCount || 1) - 1),
      }));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update notification.');
    } finally {
      lock.current = false;
    }
  };

  const markAll = async () => {
    if (lock.current || unreadCount === 0) return;
    lock.current = true;
    try {
      await api.put('/notifications/read-all');
      setData((prev) => ({ notifications: (prev?.notifications || []).map((n) => ({ ...n, isRead: true })), unreadCount: 0 }));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update notifications.');
    } finally {
      lock.current = false;
    }
  };

  // Opens the exact place the notification refers to, including the comment thread.
  const open = async (notification) => {
    if (!notification.isRead) await markRead(notification.id);
    clearCached('feed:');
    if (notification.entityType === 'user') { navigate(`/lc/users/${notification.entityId}`); return; }
    if (notification.entityType === 'group') { navigate(`/lc/groups/${notification.entityId}`); return; }
    const query = new URLSearchParams({ post: notification.entityId });
    if (notification.commentId) query.set('comment', notification.commentId);
    navigate(`/lc/feed?${query.toString()}`);
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Notifications</h1>
          <p className="mt-1 text-sm text-slate-600">
            {unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up.'}
          </p>
        </div>
        <button type="button" disabled={unreadCount === 0} onClick={markAll} className="btn-secondary !py-2 !px-3.5 !text-xs">
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </button>
      </div>

      {(error || loadError) && <p className="text-sm text-rose-600">{error || loadError}</p>}

      {loading ? (
        <div className="card divide-y divide-slate-100">
          {[0, 1, 2, 3].map((n) => <div key={n} className="h-16 animate-pulse bg-slate-100/60" />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card p-10 text-center">
          <Bell className="mx-auto mb-2 h-7 w-7 text-slate-300" />
          <p className="text-sm font-semibold text-slate-800">No notifications yet</p>
          <p className="mt-1 text-xs text-slate-500">Follows, reactions, and comments will appear here.</p>
        </div>
      ) : (
        <ul className="card divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => (
            <li key={n.id} className={`flex items-start justify-between gap-3 p-4 ${n.isRead ? '' : 'bg-brand-50/40'}`}>
              <button type="button" onClick={() => open(n)} className="flex min-w-0 items-start gap-3 text-left">
                <img
                  src={n.isAnonymousActor ? ANONYMOUS_AVATAR : n.actor?.avatar || '/avatars/avatar-1.svg'}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-full"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800">{n.message}</span>
                  <span className="mt-1 block text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</span>
                </span>
              </button>
              {!n.isRead && (
                <button type="button" onClick={() => markRead(n.id)} aria-label="Mark as read" className="shrink-0 rounded-lg p-1.5 text-brand-600 hover:bg-brand-100">
                  <Circle className="h-2.5 w-2.5 fill-current" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
