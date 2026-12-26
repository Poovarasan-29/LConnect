import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

export default function ProfilePopover({ user, onClose }) {
  if (!user?.id) return null;
  return <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
    <button type="button" onClick={onClose} className="absolute right-3 top-2 text-slate-400" aria-label="Close">×</button>
    <div className="flex gap-3"><img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-12 w-12 rounded-full" /><div className="min-w-0"><p className="font-bold text-slate-900">{user.name || user.fullName}</p><p className="mt-1 line-clamp-2 text-xs text-slate-500">{user.bio || 'Learning and connecting on LConnect.'}</p></div></div>
    <Link to={`/lc/users/${user.id}`} className="btn-secondary mt-4 w-full !py-2 !text-xs">View full profile <ExternalLink className="h-3 w-3" /></Link>
  </div>;
}
