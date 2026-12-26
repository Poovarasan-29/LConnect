import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const lockRef = useRef(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reports', { params: { status: statusFilter } });
      setReports(res.data?.data?.reports || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load reports.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleDecision = async (reportId, nextStatus) => {
    if (lockRef.current) return;
    const resolutionNote = window.prompt(`Resolution note for marking report as "${nextStatus}":`, '') ?? null;
    if (resolutionNote === null) return;

    lockRef.current = true;
    setBusyId(reportId);
    try {
      await api.put(`/admin/reports/${reportId}`, { status: nextStatus, resolutionNote });
      toast.success(`Report marked as ${nextStatus} (audited).`);
      await loadReports();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update report.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports Moderation Queue</h1>
          <p className="text-sm text-slate-400 mt-1">
            Every report resolution or dismissal is recorded in the immutable audit log.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="">All Reports</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Reporter</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading reports...</td></tr>
            ) : reports.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No reports in this view.</td></tr>
            ) : (
              reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-800/40 align-top">
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                    {report.targetType}:{report.targetId.slice(-6)}
                  </td>
                  <td className="px-4 py-3 capitalize text-amber-300 font-semibold">
                    {report.category.replace(/_/g, ' ')}
                  </td>
                  <td className="px-4 py-3 text-slate-300 max-w-xs">{report.reason || '—'}</td>
                  <td className="px-4 py-3 text-slate-400">{report.reporter?.email || '—'}</td>
                  <td className="px-4 py-3 capitalize text-slate-200">{report.status}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {report.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === report.id}
                          onClick={() => handleDecision(report.id, 'resolved')}
                          className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === report.id}
                          onClick={() => handleDecision(report.id, 'dismissed')}
                          className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-slate-300 hover:bg-slate-700 disabled:opacity-50"
                        >
                          Dismiss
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
