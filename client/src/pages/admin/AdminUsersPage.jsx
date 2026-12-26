import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const lockRef = useRef(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', { params: { search, status: statusFilter, limit: 30 } });
      setUsers(res.data?.data?.users || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleStatusChange = async (user, nextStatus) => {
    if (lockRef.current) return;
    const reason = window.prompt(`Reason for setting ${user.email} to "${nextStatus}" (logged in audit history):`, '') ?? null;
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(user.id);
    try {
      await api.put(`/admin/users/${user.id}/status`, { status: nextStatus, reason });
      toast.success(`Updated ${user.fullName} to ${nextStatus} (audited).`);
      await loadUsers();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update user status.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  const handleDelete = async (user) => {
    if (lockRef.current) return;
    const reason = window.prompt(`Permanently DELETE ${user.email}? Enter audit reason:`, '');
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(user.id);
    try {
      await api.delete(`/admin/users/${user.id}`, { data: { reason } });
      toast.success(`Deleted ${user.email} (audited).`);
      await loadUsers();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete user.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  const badgeClass = (status) => {
    if (status === 'active') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (status === 'suspended') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            Suspending or blocking revokes active sessions immediately and records an audit entry.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(searchInput.trim());
            }}
            className="relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name or email..."
              className="rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </form>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading users...</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">No users found.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">{u.fullName}</td>
                  <td className="px-4 py-3 text-slate-300">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-slate-400">{u.role}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 font-semibold capitalize ${badgeClass(u.status)}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {u.role !== 'admin' && (
                      <>
                        {u.status !== 'active' && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleStatusChange(u, 'active')}
                            className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50"
                          >
                            Reactivate
                          </button>
                        )}
                        {u.status !== 'suspended' && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleStatusChange(u, 'suspended')}
                            className="rounded-lg bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-50"
                          >
                            Suspend
                          </button>
                        )}
                        {u.status !== 'blocked' && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleStatusChange(u, 'blocked')}
                            className="rounded-lg bg-rose-500/15 px-2.5 py-1 font-semibold text-rose-300 hover:bg-rose-500/25 disabled:opacity-50"
                          >
                            Block
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u)}
                          className="rounded-lg border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/20 disabled:opacity-50 align-middle"
                          aria-label="Delete user"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
