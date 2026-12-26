import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { ANONYMOUS_AVATAR } from '../../constants/assets.js';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const lockRef = useRef(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications', { params: { page, limit: 15 } });
      setNotifications(res.data?.data?.notifications || []);
      setUnreadCount(res.data?.data?.unreadCount ?? 0);
      setMeta(res.data?.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load notifications.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkOne = async (id) => {
    if (lockRef.current) return;
    lockRef.current = true;
    try {
      const res = await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount(res.data?.data?.unreadCount ?? Math.max(0, unreadCount - 1));
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update notification.');
    } finally {
      lockRef.current = false;
    }
  };

  const handleMarkAll = async () => {
    if (lockRef.current || unreadCount === 0) return;
    lockRef.current = true;
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update notifications.');
    } finally {
      lockRef.current = false;
    }
  };

  const getTargetLink = (n) => {
    if (n.entityType === 'user') return `/app/users/${n.entityId}`;
    if (n.entityType === 'group') return `/app/groups/${n.entityId}`;
    return `/app/home?post=${n.entityId}`;
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-600 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}` : 'All caught up!'}
          </p>
        </div>

        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={handleMarkAll}
          className="btn-secondary !py-2 !px-3.5 !text-xs"
        >
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm text-slate-500">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="card p-10 text-center">
          <Bell className="mx-auto h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-800">No notifications yet</p>
          <p className="text-xs text-slate-500 mt-1">
            When learners follow you, like your posts, or comment, updates appear here.
          </p>
        </div>
      ) : (
        <ul className="card divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => {
            const avatar = n.isAnonymousActor ? ANONYMOUS_AVATAR : n.actor?.avatar || '/avatars/avatar-1.svg';
            return (
              <li
                key={n.id}
                className={`flex items-start justify-between gap-3 p-4 transition ${
                  n.isRead ? 'bg-white' : 'bg-brand-50/40'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img src={avatar} alt={n.actor?.name || 'System'} className="h-9 w-9 rounded-full shrink-0" />
                  <div className="min-w-0">
                    <Link
                      to={getTargetLink(n)}
                      onClick={() => !n.isRead && handleMarkOne(n.id)}
                      className="text-sm font-medium text-slate-800 hover:text-brand-700"
                    >
                      {n.message}
                    </Link>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkOne(n.id)}
                    className="shrink-0 p-1.5 text-brand-600 hover:bg-brand-100 rounded-lg"
                    title="Mark as read"
                    aria-label="Mark as read"
                  >
                    <Circle className="h-2.5 w-2.5 fill-current" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Page {meta.page} of {meta.totalPages}</span>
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
  );
}
