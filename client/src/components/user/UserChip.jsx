import { useState } from 'react';
import ProfilePopover from './ProfilePopover.jsx';

/**
 * Avatar + name that opens a compact profile card in place instead of navigating away.
 */
export default function UserChip({ user, subtitle, size = 'md', align = 'left', className = '' }) {
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const nameSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <div className={`relative flex min-w-0 items-center gap-2.5 ${className}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="shrink-0" aria-label={`Open ${user.fullName || user.name} card`}>
        <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className={`${dims} rounded-full`} />
      </button>
      <button type="button" onClick={() => setOpen((v) => !v)} className="min-w-0 text-left">
        <span className={`block truncate font-semibold text-slate-900 ${nameSize}`}>{user.fullName || user.name}</span>
        {subtitle && <span className="block truncate text-[11px] text-slate-500">{subtitle}</span>}
      </button>
      {open && <ProfilePopover user={user} align={align} onClose={() => setOpen(false)} />}
    </div>
  );
}
