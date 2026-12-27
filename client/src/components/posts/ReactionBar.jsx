import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Share2, ThumbsUp } from 'lucide-react';
import { REACTIONS, reactionEmoji } from '../../constants/reactions.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MaskIcon from '../common/MaskIcon.jsx';

export default function ReactionBar({
  summary = {},
  viewerReactions = [],
  commentCount = 0,
  masked = false,
  onToggleMask,
  onReact,
  onOpenComments,
  onOpenReactors,
  onShare,
}) {
  const { user } = useAuth();
  const [hover, setHover] = useState(false);
  const [pending, setPending] = useState([]);
  const closeTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const open = () => { window.clearTimeout(closeTimer.current); setHover(true); };
  const close = () => { closeTimer.current = window.setTimeout(() => setHover(false), 160); };

  const total = Object.values(summary).reduce((sum, value) => sum + (value || 0), 0);
  const topThree = Object.entries(summary).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const active = viewerReactions.includes('like');

  const choose = async (type) => {
    if (pending.includes(type)) return;
    setPending((current) => [...current, type]);
    try {
      await onReact?.(type);
    } finally {
      setPending((current) => current.filter((item) => item !== type));
    }
  };

  return (
    <div className="mt-3 border-t border-slate-100 pt-2">
      {total > 0 && (
        <button
          type="button"
          onClick={onOpenReactors}
          className="mb-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[11px] text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        >
          <span className="flex -space-x-0.5">{topThree.map(([type]) => <span key={type}>{reactionEmoji(type)}</span>)}</span>
          <span>{total}</span>
        </button>
      )}

      <div className="flex items-center gap-1">
        <div className="relative" onMouseEnter={open} onMouseLeave={close} onFocus={open} onBlur={close}>
          {hover && (
            <div className="absolute bottom-full left-0 z-30 mb-1.5 flex items-center gap-1.5">
              <div className="flex shrink-0 flex-col items-center gap-0.5 rounded-full border border-slate-200 bg-white px-1 py-1 shadow-lg">
                {masked ? (
                  <MaskIcon className="h-6 w-6" title="Anonymous reaction profile" />
                ) : (
                  <img src={user?.avatar || '/avatars/avatar-1.svg'} alt="Your profile" className="h-6 w-6 rounded-full" />
                )}
                <button
                  type="button"
                  onClick={onToggleMask}
                  title={masked ? 'Show your profile on reactions' : 'React anonymously'}
                  aria-label={masked ? 'Anonymous reactions: on' : 'Anonymous reactions: off'}
                  aria-pressed={masked}
                  className={`rounded-full p-0.5 transition hover:ring-1 hover:ring-slate-300 ${masked ? 'bg-brand-100 ring-1 ring-brand-500' : 'opacity-60'}`}
                >
                  <MaskIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="flex gap-0.5 rounded-full border border-slate-200 bg-white px-1.5 py-1 shadow-lg">
                {REACTIONS.map(({ id, emoji, label }) => (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    aria-label={label}
                    onClick={() => { choose(id); setHover(false); }}
                    disabled={pending.includes(id)}
                    className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-base leading-none transition hover:scale-110 disabled:opacity-50 ${viewerReactions.includes(id) ? 'bg-brand-50' : ''}`}
                  >
                    <span>{emoji}</span>
                    {summary[id] > 0 && <span className="text-[10px] text-slate-500">{summary[id]}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => choose('like')}
            disabled={pending.includes('like')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition hover:bg-slate-100 disabled:opacity-50 ${active ? 'text-brand-600' : 'text-slate-600'}`}
          >
            <ThumbsUp className={`h-4 w-4 ${active ? 'fill-current' : ''}`} />
            <span>Like</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenComments}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Comment{commentCount ? ` ${commentCount}` : ''}</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Share</span>
        </button>


      </div>
    </div>
  );
}
