import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EyeOff, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { ANONYMOUS_AVATAR } from '../../constants/assets.js';
import LoadingButton from '../common/LoadingButton.jsx';

export default function CommentsSection({ postId, onCountChange }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [editContent, setEditContent] = useState('');
  const submitLockRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/posts/${postId}/comments`)
      .then((res) => {
        if (active) setComments(res.data?.data?.comments || []);
      })
      .catch(() => {
        if (active) toast.error('Could not load comments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [postId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || !content.trim()) return;

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.post(`/posts/${postId}/comments`, {
        content: content.trim(),
        isAnonymous,
      });
      const created = res.data?.data?.comment;
      if (created) {
        setComments((prev) => [...prev, created]);
        onCountChange?.(1);
      }
      setContent('');
      setIsAnonymous(false);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not post comment.');
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleUpdate = async (commentId) => {
    if (!editContent.trim() || submitLockRef.current) return;
    submitLockRef.current = true;
    try {
      const res = await api.put(`/comments/${commentId}`, { content: editContent.trim() });
      const updated = res.data?.data?.comment;
      if (updated) {
        setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      }
      setEditingId('');
      toast.success('Comment updated.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update comment.');
    } finally {
      submitLockRef.current = false;
    }
  };

  const handleDelete = async (commentId) => {
    if (submitLockRef.current) return;
    if (!window.confirm('Delete this comment?')) return;
    submitLockRef.current = true;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      onCountChange?.(-1);
      toast.success('Comment deleted.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete comment.');
    } finally {
      submitLockRef.current = false;
    }
  };

  return (
    <div className="mt-4 border-t border-slate-100 pt-4 space-y-3">
      <form onSubmit={handleAdd} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1200}
            disabled={submitting}
            placeholder="Write a helpful comment..."
            className="input-field !py-2 text-xs"
          />
          <LoadingButton
            type="submit"
            loading={submitting}
            disabled={!content.trim()}
            loadingText="..."
            className="btn-primary !py-2 !px-3.5 !text-xs shrink-0"
          >
            Reply
          </LoadingButton>
        </div>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            disabled={submitting}
            className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
          />
          <EyeOff className="h-3 w-3 text-slate-400" />
          <span>Comment anonymously (as Guest)</span>
        </label>
      </form>

      {loading ? (
        <p className="text-xs text-slate-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-400">No comments yet. Start the discussion!</p>
      ) : (
        <ul className="space-y-2.5">
          {comments.map((comment) => {
            const avatar = comment.isAnonymous ? ANONYMOUS_AVATAR : comment.author?.avatar || '/avatars/avatar-1.svg';
            const canLinkProfile = !comment.isAnonymous && Boolean(comment.author?.id);

            return (
              <li key={comment.id} className="rounded-xl bg-slate-50 px-3.5 py-2.5 border border-slate-200/60">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <img src={avatar} alt={comment.author?.name || 'Guest'} className="h-6 w-6 rounded-full" />
                    <div>
                      {canLinkProfile ? (
                        <Link
                          to={`/app/users/${comment.author.id}`}
                          className="text-xs font-semibold text-slate-900 hover:text-brand-600"
                        >
                          {comment.author.name}
                        </Link>
                      ) : (
                        <span className="text-xs font-semibold text-slate-700">
                          {comment.author?.name || 'Guest'}
                          {comment.isAnonymous && (
                            <span className="ml-1.5 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              Anonymous
                            </span>
                          )}
                        </span>
                      )}
                      <span className="ml-2 text-[11px] text-slate-400">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {comment.isOwner && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditContent(comment.content);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-700"
                        aria-label="Edit comment"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(comment.id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {editingId === comment.id ? (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="input-field !py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdate(comment.id)}
                      className="btn-primary !py-1.5 !px-3 !text-xs"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId('')}
                      className="btn-secondary !py-1.5 !px-2.5 !text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                    {comment.content}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
