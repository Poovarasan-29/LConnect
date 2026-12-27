import { useEffect, useRef, useState } from 'react';
import { Lock, UsersRound } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Modal from '../common/Modal.jsx';

const PROFILE_OPTIONS = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'trusted', label: 'Only I follow' },
  { value: 'nobody', label: 'No one' },
];

export default function SettingsModal({ open, onClose }) {
  const { user, setUser } = useAuth();
  const [prefs, setPrefs] = useState({ profileVisibility: 'everyone', connectionsVisibility: 'everyone' });
  const [status, setStatus] = useState('');
  const lock = useRef(false);

  useEffect(() => {
    if (!user) return;
    setPrefs({
      profileVisibility: user.profileVisibility || 'everyone',
      connectionsVisibility: user.connectionsVisibility || 'everyone',
    });
  }, [user, open]);

  // Saves only when the choice actually changes — selecting the same value makes no request.
  const change = async (field, value) => {
    if (prefs[field] === value || lock.current) return;
    const previous = prefs;
    const next = { ...prefs, [field]: value };
    setPrefs(next);
    lock.current = true;
    setStatus('Saving...');
    try {
      const res = await api.put('/users/me', next);
      if (res.data?.data?.user) setUser(res.data.data.user);
      setStatus('Saved');
      window.setTimeout(() => setStatus(''), 1600);
    } catch (err) {
      setPrefs(previous);
      setStatus(err.friendlyMessage || 'Could not save.');
    } finally {
      lock.current = false;
    }
  };

  return (
    <Modal open={open} title="Settings" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <label htmlFor="profile-visibility" className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Lock className="h-4 w-4 text-brand-600" />
            Who can see the profile (Posts)
          </label>
          <select
            id="profile-visibility"
            value={prefs.profileVisibility}
            onChange={(e) => change('profileVisibility', e.target.value)}
            className="input-field mt-2"
          >
            {PROFILE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="connections-visibility" className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <UsersRound className="h-4 w-4 text-brand-600" />
            Who can see the followers and following
          </label>
          <select
            id="connections-visibility"
            value={prefs.connectionsVisibility}
            onChange={(e) => change('connectionsVisibility', e.target.value)}
            className="input-field mt-2"
          >
            {PROFILE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3">
          <span className="text-xs text-slate-500">Signed in as {user?.email}</span>
          {status && <span className={`text-xs font-semibold ${status === 'Saved' ? 'text-emerald-600' : status === 'Saving...' ? 'text-slate-500' : 'text-rose-600'}`}>{status}</span>}
        </div>
      </div>
    </Modal>
  );
}
