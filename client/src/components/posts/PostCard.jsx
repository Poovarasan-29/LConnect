import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Flag,
  Heart,
  MessageCircle,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { ANONYMOUS_AVATAR, POST_TYPE_LABELS } from '../../constants/assets.js';
import CommentsSection from './CommentsSection.jsx';
import ReportModal from './ReportModal.jsx';

export default function PostCard({ post, onUpdated, onDeleted, onHashtagClick }) {
  const [liked, setLiked] = useState(Boolean(post.isLiked));
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [commentCount, setCommentCount] = useState(post.commentCount || 0);
  const [showComments, setShowComments] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content || '');
  const [reportOpen, setReportOpen] = useState(false);

  const likeLockRef = useRef(false);
  const actionLockRef = useRef(false);
  const [liking, setLiking] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const canLinkAuthor = !post.isAnonymous && Boolean(post.author?.id);
  const avatarSrc = post.isAnonymous
    ? ANONYMOUS_AVATAR
    : post.author?.avatar || '/avatars/avatar-1.svg';

  const handleToggleLike = async () => {
    if (likeLockRef.current) return;
    likeLockRef.current = true;
    setLiking(true);
    try {
      const res = await api.post(`/posts/${post.id}/like`);
      setLiked(Boolean(res.data?.data?.liked));
      setLikeCount(res.data?.data?.likeCount ?? likeCount);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update like.');
    } finally {
      likeLockRef.current = false;
      setLiking(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/app/home?post=${post.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Post link copied!');
    } catch {
      toast(shareUrl);
    }
  };

  const handleSaveEdit = async () => {
    if (actionLockRef.current || editContent.trim().length < 5) {
      toast.error('Post content must be at least 5 characters.');
      return;
    }
    actionLockRef.current = true;
    setSavingEdit(true);
    try {
      const res = await api.put(`/posts/${post.id}`, {
        content: editContent.trim(),
        postType: post.postType,
        externalUrl: post.externalUrl,
        hashtags: post.hashtags,
      });
      if (res.data?.data?.post && onUpdated) {
        onUpdated(res.data.data.post);
      }
      setEditing(false);
      toast.success('Post updated.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update post.');
    } finally {
      actionLockRef.current = false;
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (actionLockRef.current) return;
    if (!window.confirm('Delete this post permanently?')) return;
    actionLockRef.current = true;
    try {
      await api.delete(`/posts/${post.id}`);
      toast.success('Post deleted.');
      onDeleted?.(post.id);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete post.');
    } finally {
      actionLockRef.current = false;
    }
  };

  return (
    <article className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={avatarSrc}
            alt={post.author?.name || 'Guest'}
            className="h-10 w-10 rounded-full shrink-0 ring-1 ring-slate-200"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {canLinkAuthor ? (
                <Link
                  to={`/app/users/${post.author.id}`}
                  className="text-sm font-bold text-slate-900 hover:text-brand-600 truncate"
                >
                  {post.author.name}
                </Link>
              ) : (
                <span className="text-sm font-bold text-slate-800">
                  {post.author?.name || 'Guest'}
                </span>
              )}
              {post.isAnonymous && (
                <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white">
                  Anonymous
                </span>
              )}
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
                {POST_TYPE_LABELS[post.postType] || 'Learning Update'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {new Date(post.createdAt).toLocaleString()}
              {post.group?.name ? ` · in ${post.group.name}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {post.isOwner ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditContent(post.content);
                  setEditing((v) => !v);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Edit post"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Delete post"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Report post"
              title="Report post"
            >
              <Flag className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {editing ? (
        <div className="mt-3 space-y-2">
          <textarea
            rows={3}
            maxLength={3000}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="btn-secondary !py-1.5 !px-3 !text-xs">
              Cancel
            </button>
            <button
              type="button"
              disabled={savingEdit}
              onClick={handleSaveEdit}
              className="btn-primary !py-1.5 !px-3 !text-xs"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-slate-800 whitespace-pre-line">{post.content}</p>
      )}

      {post.externalUrl && (
        <a
          href={post.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{post.externalUrl}</span>
        </a>
      )}

      {post.hashtags?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.hashtags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onHashtagClick?.(tag)}
              className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={liking}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
            liked
              ? 'bg-rose-50 text-rose-600'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
          <span>{likeCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{commentCount}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>Share</span>
        </button>
      </div>

      {showComments && (
        <CommentsSection
          postId={post.id}
          onCountChange={(delta) => setCommentCount((c) => Math.max(0, c + delta))}
        />
      )}

      <ReportModal
        isOpen={reportOpen}
        endpoint={`/posts/${post.id}/report`}
        title="Report Post"
        onClose={() => setReportOpen(false)}
      />
    </article>
  );
}
