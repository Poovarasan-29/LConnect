import { useEffect, useMemo, useRef, useState } from 'react';
import { Link2, Pencil, Reply, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatDate } from '../../utils/format.js';
import LoadingButton from '../common/LoadingButton.jsx';
import MaskIcon from '../common/MaskIcon.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import ExpandableText from '../common/ExpandableText.jsx';
import ProfilePopover from '../user/ProfilePopover.jsx';

const MAX = 1200;

function CommentComposer({ postId, parentId = null, placeholder, autoFocus = false, onAdded, onCancel }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [masked, setMasked] = useState(false);
  const [focused, setFocused] = useState(autoFocus);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const submit = async (event) => {
    event.preventDefault();
    if (lock.current || !content.trim()) return;
    lock.current = true;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post(`/posts/${postId}/comments`, {
        content: content.trim(),
        isAnonymous: masked,
        parentCommentId: parentId,
      });
      onAdded?.(res.data.data.comment);
      setContent('');
      setMasked(false);
      onCancel?.();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not post comment.');
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };

  const showTools = focused || content.length > 0;

  return (
    <form onSubmit={submit} className="space-y-1.5">
      <div className="flex min-w-0 items-start gap-2">
        <div className="flex shrink-0 flex-col items-center gap-1">
          {masked ? (
            <MaskIcon className="h-8 w-8" title="Anonymous profile" />
          ) : (
            <img src={user?.avatar || '/avatars/avatar-1.svg'} alt="Your profile" className="h-8 w-8 rounded-full" />
          )}
          {showTools && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setMasked((v) => !v)}
              title={masked ? 'Your name is hidden' : 'Comment with your name hidden'}
              aria-label={masked ? 'Comment anonymously: on' : 'Comment anonymously: off'}
              aria-pressed={masked}
              className={`rounded-full p-0.5 transition hover:ring-2 hover:ring-slate-200 ${masked ? 'bg-brand-100 ring-2 ring-brand-500' : 'opacity-60'}`}
            >
              <MaskIcon className="h-5 w-5" />
            </button>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            ref={inputRef}
            rows={showTools ? 2 : 1}
            maxLength={MAX}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            className="input-field resize-none !py-2 text-xs"
          />
        </div>
        <LoadingButton type="submit" disabled={!content.trim()} loading={submitting} loadingText="..." className="btn-primary shrink-0 !px-3 !py-2 !text-xs">
          {parentId ? 'Reply' : 'Post'}
        </LoadingButton>
      </div>

      {showTools && (
        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span>{masked ? 'Your name stays hidden on this comment.' : ''}</span>
          <span className="flex items-center gap-3">
            <span>{content.length}/{MAX}</span>
            {onCancel && (
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onCancel} className="font-semibold text-slate-500 hover:text-slate-700">
                Cancel
              </button>
            )}
          </span>
        </div>
      )}

      {error && <p className="text-[11px] text-rose-600">{error}</p>}
    </form>
  );
}

export default function CommentsSection({ postId, onCountChange, highlightCommentId = '' }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editContent, setEditContent] = useState('');
  const [replyId, setReplyId] = useState('');
  const [previewId, setPreviewId] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [copiedId, setCopiedId] = useState('');
  const lock = useRef(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/posts/${postId}/comments`, { params: { limit: 50 } })
      .then((res) => active && setComments(res.data?.data?.comments || []))
      .catch((err) => active && setError(err.friendlyMessage || 'Could not load comments.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [postId]);

  useEffect(() => {
    if (!highlightCommentId || loading) return;
    document.getElementById(`comment-${highlightCommentId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [highlightCommentId, loading]);

  const childrenOf = useMemo(() => {
    const map = new Map();
    comments.forEach((c) => {
      if (!c.parentCommentId) return;
      map.set(c.parentCommentId, [...(map.get(c.parentCommentId) || []), c]);
    });
    return map;
  }, [comments]);

  const saveEdit = async (id) => {
    if (lock.current || !editContent.trim()) return;
    lock.current = true;
    try {
      const res = await api.put(`/comments/${id}`, { content: editContent.trim() });
      setComments((prev) => prev.map((c) => (c.id === id ? res.data.data.comment : c)));
      setEditingId('');
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update comment.');
    } finally {
      lock.current = false;
    }
  };

  const removeComment = async (id) => {
    try {
      const res = await api.delete(`/comments/${id}`);
      const removedIds = new Set([id]);
      let changed = true;
      while (changed) {
        changed = false;
        comments.forEach((comment) => {
          if (comment.parentCommentId && removedIds.has(comment.parentCommentId) && !removedIds.has(comment.id)) {
            removedIds.add(comment.id);
            changed = true;
          }
        });
      }
      setComments((prev) => prev.filter((comment) => !removedIds.has(comment.id)));
      onCountChange?.(-(res.data?.data?.deletedCount || removedIds.size));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not delete comment.');
    }
  };

  const shareComment = async (id) => {
    const url = `${window.location.origin}/lc/feed?post=${postId}&comment=${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(''), 1800);
    } catch {
      setError('Copy the link from your address bar to share this comment.');
    }
  };

  const displayName = (c) => {
    if (!c.isAnonymous) return c.author?.name || 'Learner';
    return c.isOwner ? `${c.author?.name || 'Guest'} (You)` : c.author?.name || 'Guest';
  };

  const renderComment = (comment, depth = 0) => {
    const replies = childrenOf.get(comment.id) || [];
    const canOpenCard = !comment.isAnonymous && comment.author?.id;

    return (
      <li key={comment.id} className={depth ? 'ml-2 min-w-0 border-l-2 border-slate-200 pl-2 sm:ml-6 sm:pl-3' : 'min-w-0'}>
        <div
          id={`comment-${comment.id}`}
          className={`group rounded-xl p-3 transition ${highlightCommentId === comment.id ? 'bg-brand-50 ring-1 ring-brand-200' : 'bg-slate-50'}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="relative flex min-w-0 items-center gap-2">
              <button type="button" disabled={!canOpenCard} onClick={() => setPreviewId(previewId === comment.id ? '' : comment.id)}>
                {comment.isAnonymous ? (
                  <MaskIcon className="h-7 w-7" title="Anonymous profile" />
                ) : (
                  <img src={comment.author?.avatar || '/avatars/avatar-1.svg'} alt="" className="h-7 w-7 rounded-full" />
                )}
              </button>
              <div className="min-w-0">
                <button
                  type="button"
                  disabled={!canOpenCard}
                  onClick={() => setPreviewId(previewId === comment.id ? '' : comment.id)}
                  className="truncate text-xs font-semibold text-slate-900"
                >
                  {displayName(comment)}
                </button>
                <span className="ml-2 text-[10px] text-slate-400">{formatDate(comment.createdAt)}</span>
              </div>
              {previewId === comment.id && canOpenCard && (
                <ProfilePopover user={comment.author} onClose={() => setPreviewId('')} />
              )}
            </div>

            <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition focus-within:opacity-100 group-hover:opacity-100">
              <button type="button" onClick={() => shareComment(comment.id)} aria-label="Copy comment link" className="rounded p-1 text-slate-400 hover:text-slate-700">
                <Link2 className="h-3.5 w-3.5" />
              </button>
              {comment.isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }}
                    aria-label="Edit comment"
                    className="rounded p-1 text-slate-400 hover:text-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(comment.id)}
                    aria-label="Delete comment"
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {editingId === comment.id ? (
            <div className="mt-2 space-y-1.5">
              <textarea
                rows={2}
                maxLength={MAX}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="input-field resize-none !py-2 text-xs"
              />
              <div className="flex items-center justify-end gap-2">
                <span className="mr-auto text-[10px] text-slate-400">{editContent.length}/{MAX}</span>
                <button type="button" onClick={() => setEditingId('')} className="btn-secondary !py-1 !px-2.5 !text-[11px]">Cancel</button>
                <button type="button" disabled={!editContent.trim()} onClick={() => saveEdit(comment.id)} className="btn-primary !py-1 !px-2.5 !text-[11px]">Save</button>
              </div>
            </div>
          ) : (
            <ExpandableText text={comment.content} maxHeight={300} className="mt-2 text-xs leading-5 text-slate-700" />
          )}

          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setReplyId(replyId === comment.id ? '' : comment.id)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-700"
            >
              <Reply className="h-3 w-3" />
              Reply
            </button>
            {copiedId === comment.id && <span className="text-[11px] text-emerald-600">Link copied</span>}
          </div>

          {replyId === comment.id && (
            <div className="mt-2">
              <CommentComposer
                postId={postId}
                parentId={comment.id}
                autoFocus
                placeholder={`Reply to ${displayName(comment)}`}
                onCancel={() => setReplyId('')}
                onAdded={(created) => { setComments((prev) => [...prev, created]); onCountChange?.(1); }}
              />
            </div>
          )}
        </div>

        {replies.length > 0 && <ul className="mt-2 space-y-2">{replies.map((child) => renderComment(child, depth + 1))}</ul>}
      </li>
    );
  };

  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      <CommentComposer
        postId={postId}
        placeholder="Write a comment..."
        onAdded={(created) => { setComments((prev) => [...prev, created]); onCountChange?.(1); }}
      />

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {loading ? (
        <p className="text-xs text-slate-400">Loading comments...</p>
      ) : (
        <ul className="space-y-2">{comments.filter((c) => !c.parentCommentId).map((c) => renderComment(c))}</ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete comment"
        message="This comment and its replies will be removed for everyone. This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => removeComment(pendingDelete)}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
