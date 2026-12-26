import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminSettingsPage() {
  const { user } = useAuth();

  const auditedOps = [
    'Admin login & failed admin login attempts',
    'User suspend, block, reactivate, and permanent deletion',
    'Revealing real authors of anonymous Guest posts',
    'Revealing real authors of anonymous Guest comments',
    'Admin deletion of posts, comments, or groups',
    'Report resolution and dismissal decisions',
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Console Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Security posture and selective audit configuration overview.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
        <h2 className="text-sm font-bold text-white">Current Administrator</h2>
        <p className="text-sm text-slate-300">{user?.fullName} · <span className="text-indigo-300">{user?.email}</span></p>
        <p className="text-xs text-slate-500">
          Admin accounts are created exclusively via the controlled <code>npm run seed:admin</code> script and cannot be created through public signup.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-400">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-sm font-bold text-white">Enforced Audit Scope (High-Impact Actions Only)</h2>
        </div>
        <ul className="space-y-2 text-xs text-slate-300 list-disc pl-5">
          {auditedOps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
