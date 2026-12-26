import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

const AUDIT_FILTER_OPTIONS = [
  'ADMIN_LOGIN',
  'ADMIN_LOGIN_FAILED',
  'USER_SUSPENDED',
  'USER_BLOCKED',
  'USER_REACTIVATED',
  'USER_DELETED',
  'ANONYMOUS_POST_IDENTITY_REVEALED',
  'ANONYMOUS_COMMENT_IDENTITY_REVEALED',
  'POST_DELETED_BY_ADMIN',
  'COMMENT_DELETED_BY_ADMIN',
  'GROUP_DELETED_BY_ADMIN',
  'REPORT_RESOLVED',
  'REPORT_DISMISSED',
];

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/audit-logs', {
        params: { action: actionFilter || undefined, limit: 50 },
      });
      setLogs(res.data?.data?.logs || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [actionFilter]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const badgeTone = (action) => {
    if (action.includes('REVEALED')) return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    if (action.includes('BLOCKED') || action.includes('DELETED') || action.includes('FAILED')) {
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    }
    if (action.includes('SUSPENDED')) return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
    return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Immutable Audit Logs</h1>
          <p className="text-sm text-slate-400 mt-1">
            Append-only log of sensitive admin actions (no edit or delete endpoints exist).
          </p>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Actions</option>
          {AUDIT_FILTER_OPTIONS.map((action) => (
            <option key={action} value={action}>
              {action.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading audit history...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No audited events recorded yet.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 align-top">
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${badgeTone(log.action)}`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-200">{log.admin?.email || 'Unknown'}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                    {log.targetType}:{log.targetId ? log.targetId.slice(-8) : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-300 max-w-xs">{log.reason || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
