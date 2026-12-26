import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function AdminCommentsPage() {
  const [tab, setTab] = useState('anonymous');
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const lockRef = useRef(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = tab === 'anonymous' ? '/admin/anonymous-comments' : '/admin/comments';
      const res = await api.get(endpoint, { params: { limit: 30 } });
      setComments(res.data?.data?.comments || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load comments.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleRevealAuthor = async (commentId) => {
    if (lockRef.current) return;
    const reason = window.prompt('Reason for revealing this Guest commenter (strictly audited):', 'Moderation review');
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(commentId);
    try {
      const res = await api.post(`/admin/anonymous-comments/${commentId}/reveal-author`, { reason });
      const revealed = res.data?.data?.comment;
      if (revealed) {
        setComments((prev) => prev.map((c) => (c.id === commentId ? revealed : c)));
      }
      toast.success('Commenter identity revealed and logged in Audit Logs.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not reveal commenter.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  const handleDelete = async (commentId) => {
    if (lockRef.current) return;
    const reason = window.prompt('Reason for deleting this comment (audited):', 'Policy violation');
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(commentId);
    try {
      await api.delete(`/admin/comments/${commentId}`, { data: { reason } });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      toast.success('Comment deleted (audited).');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete comment.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Comments &amp; Anonymous Inspection</h1>
          <p className="text-sm text-slate-400 mt-1">
            Inspect anonymous replies responsibly. Revealing a Guest identity always records an audit entry.
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'anonymous', label: 'Anonymous Comments' },
            { id: 'all', label: 'All Comments' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Content</th>
              <th className="px-4 py-3">Anonymous</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading comments...</td></tr>
            ) : comments.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No comments found.</td></tr>
            ) : (
              comments.map((comment) => (
                <tr key={comment.id} className="hover:bg-slate-800/40 align-top">
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-400">{comment.id.slice(-8)}</td>
                  <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                    {comment.author?.isRevealed ? comment.author.fullName || comment.author.name : 'Guest (Masked)'}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {comment.author?.isRevealed ? comment.author.email || '—' : 'Hidden'}
                  </td>
                  <td className="px-4 py-3 text-slate-300 max-w-xs">{comment.content}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${comment.isAnonymous ? 'bg-amber-500/15 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>
                      {comment.isAnonymous ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {comment.isAnonymous && !comment.author?.isRevealed && (
                      <button
                        type="button"
                        disabled={busyId === comment.id}
                        onClick={() => handleRevealAuthor(comment.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Reveal Author
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === comment.id}
                      onClick={() => handleDelete(comment.id)}
                      className="inline-flex items-center rounded-lg border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/20 disabled:opacity-50 align-middle"
                      aria-label="Delete comment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
