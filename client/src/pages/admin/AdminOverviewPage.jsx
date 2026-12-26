import { useEffect, useState } from 'react';
import {
  EyeOff,
  FileText,
  Flag,
  MessageSquare,
  ScrollText,
  ShieldAlert,
  UserCheck,
  Users,
  UsersRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function AdminOverviewPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/admin/dashboard')
      .then((res) => {
        if (active) setMetrics(res.data?.data?.metrics || null);
      })
      .catch((err) => {
        if (active) toast.error(err.friendlyMessage || 'Could not load admin metrics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-sm text-slate-400">Loading platform metrics...</div>;
  }

  const cards = [
    { label: 'Total Users', value: metrics?.totalUsers ?? 0, icon: Users, accent: 'text-indigo-400 bg-indigo-500/15' },
    { label: 'Active Users', value: metrics?.activeUsers ?? 0, icon: UserCheck, accent: 'text-emerald-400 bg-emerald-500/15' },
    { label: 'Suspended / Blocked', value: (metrics?.suspendedUsers ?? 0) + (metrics?.blockedUsers ?? 0), icon: ShieldAlert, accent: 'text-rose-400 bg-rose-500/15' },
    { label: 'Total Posts', value: metrics?.totalPosts ?? 0, icon: FileText, accent: 'text-sky-400 bg-sky-500/15' },
    { label: 'Anonymous Posts', value: metrics?.anonymousPosts ?? 0, icon: EyeOff, accent: 'text-amber-400 bg-amber-500/15' },
    { label: 'Total Comments', value: metrics?.totalComments ?? 0, icon: MessageSquare, accent: 'text-violet-400 bg-violet-500/15' },
    { label: 'Anonymous Comments', value: metrics?.anonymousComments ?? 0, icon: EyeOff, accent: 'text-orange-400 bg-orange-500/15' },
    { label: 'Learning Groups', value: metrics?.totalGroups ?? 0, icon: UsersRound, accent: 'text-teal-400 bg-teal-500/15' },
    { label: 'Pending Reports', value: metrics?.pendingReports ?? 0, icon: Flag, accent: 'text-rose-300 bg-rose-500/15' },
    { label: 'Audit Log Events', value: metrics?.auditEventsCount ?? 0, icon: ScrollText, accent: 'text-indigo-300 bg-indigo-500/15' },
  ];

  const anonPostPct = metrics?.totalPosts ? Math.round((metrics.anonymousPosts / metrics.totalPosts) * 100) : 0;
  const anonCommentPct = metrics?.totalComments ? Math.round((metrics.anonymousComments / metrics.totalComments) * 100) : 0;
  const activeUserPct = metrics?.totalUsers ? Math.round((metrics.activeUsers / metrics.totalUsers) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Platform Overview</h1>
        <p className="text-sm text-slate-400 mt-1">
          Live counts across registered learners, anonymous content, communities, and moderation queue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{label}</span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
        <h2 className="text-sm font-bold text-white">Health &amp; Anonymity Ratios</h2>
        {[
          { label: 'Active Accounts Share', pct: activeUserPct, bar: 'bg-emerald-500' },
          { label: 'Anonymous Posts Share', pct: anonPostPct, bar: 'bg-amber-500' },
          { label: 'Anonymous Comments Share', pct: anonCommentPct, bar: 'bg-indigo-500' },
        ].map((row) => (
          <div key={row.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">{row.label}</span>
              <span className="font-semibold text-white">{row.pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${row.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
