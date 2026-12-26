import { useCallback, useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function AdminGroupsPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const lockRef = useRef(false);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/groups');
      setGroups(res.data?.data?.groups || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load groups.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleDelete = async (group) => {
    if (lockRef.current) return;
    const reason = window.prompt(`Permanently delete group "${group.name}"? Enter audit reason:`, '');
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(group.id);
    try {
      await api.delete(`/admin/groups/${group.id}`, { data: { reason } });
      setGroups((prev) => prev.filter((g) => g.id !== group.id));
      toast.success('Group deleted (audited).');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete group.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Group Moderation</h1>
        <p className="text-sm text-slate-400 mt-1">
          Remove violating learning communities. Deletions are permanently logged in audit history.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Group Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Creator</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading groups...</td></tr>
            ) : groups.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No groups created yet.</td></tr>
            ) : (
              groups.map((g) => (
                <tr key={g.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-semibold text-white">{g.name}</td>
                  <td className="px-4 py-3 text-slate-300">{g.category}</td>
                  <td className="px-4 py-3 capitalize text-slate-400">{g.visibility}</td>
                  <td className="px-4 py-3 text-slate-300">{g.memberCount}</td>
                  <td className="px-4 py-3 text-slate-400">{g.creator?.email || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={busyId === g.id}
                      onClick={() => handleDelete(g)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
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
