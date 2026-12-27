import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Flag, Globe, Lock, Pencil, Trash2, UserRoundCheck } from 'lucide-react';
import api from '../../services/api.js';
import { clearCached } from '../../services/queryCache.js';
import { POST_TYPE_LABELS } from '../../constants/assets.js';
import { formatDate } from '../../utils/format.js';
import CommentsSection from './CommentsSection.jsx';
import ReportModal from './ReportModal.jsx';
import ReactionBar from './ReactionBar.jsx';
import ReactorsModal from './ReactorsModal.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import ExpandableText from '../common/ExpandableText.jsx';
import MaskIcon from '../common/MaskIcon.jsx';
import ProfilePopover from '../user/ProfilePopover.jsx';

export default function PostCard({
  post,
  onUpdated,
  onDeleted,
  onHashtagClick,
  defaultOpenComments = false,
  highlightCommentId = '',
}) {
  const [reactions, setReactions] = useState(post.viewerReactions || []);
  const [summary, setSummary] = useState(post.reactionSummary || {});
  const [commentCount, setCommentCount] = useState(post.commentCount || 0);
  const [showComments, setShowComments] = useState(defaultOpenComments);
  const [maskReactions, setMaskReactions] = useState(false);
  const [showReactors, setShowReactors] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content || '');
  const [editMask, setEditMask] = useState(post.isAnonymous);
  const [editVisibility, setEditVisibility] = useState(post.visibility || 'public');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [report, setReport] = useState(false);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);

  useEffect(() => { if (defaultOpenComments) setShowComments(true); }, [defaultOpenComments]);
  useEffect(() => {
    setReactions(post.viewerReactions || []);
    setSummary(post.reactionSummary || {});
    setCommentCount(post.commentCount || 0);
  }, [post.id, post.viewerReactions, post.reactionSummary, post.commentCount]);

  const canOpenProfile = !post.isAnonymous && Boolean(post.author?.id);
  const authorName = post.isAnonymous ? (post.isOwner ? 'Guest (You)' : 'Guest') : post.author?.name || 'Learner';

  const react = async (type) => {
    const wasActive = reactions.includes(type);
    setReactions((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
    setSummary((current) => ({ ...current, [type]: Math.max(0, (current[type] || 0) + (wasActive ? -1 : 1)) }));
    try {
      const res = await api.post(`/posts/${post.id}/like`, { reaction: type, isAnonymous: maskReactions });
      const viewerReactions = res.data?.data?.viewerReactions || [];
      const reactionSummary = res.data?.data?.reactionSummary || {};
      const likeCount = res.data?.data?.likeCount ?? Object.values(reactionSummary).reduce((total, count) => total + count, 0);
      setReactions(viewerReactions);
      setSummary(reactionSummary);
      clearCached('feed:');
      onUpdated?.({ ...post, viewerReactions, reactionSummary, likeCount, isLiked: viewerReactions.includes('like') });
    } catch (err) {
      setReactions((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
      setSummary((current) => ({ ...current, [type]: Math.max(0, (current[type] || 0) + (wasActive ? 1 : -1)) }));
      setError(err.friendlyMessage || 'Could not save your reaction.');
    }
  };

  const save = async () => {
    if (lock.current || editContent.trim().length < 5) return;
    lock.current = true;
    try {
      const res = await api.put(`/posts/${post.id}`, {
        content: editContent.trim(),
        postType: post.postType,
        externalUrl: post.externalUrl,
        hashtags: post.hashtags,
        isAnonymous: editMask,
        visibility: editVisibility,
      });
      onUpdated?.(res.data.data.post);
      setEditing(false);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not save changes.');
    } finally {
      lock.current = false;
    }
  };

  const cancelEdit = () => {
    setEditContent(post.content || '');
    setEditMask(post.isAnonymous);
    setEditVisibility(post.visibility || 'public');
    setEditing(false);
  };

  const remove = async () => {
    try {
      await api.delete(`/posts/${post.id}`);
      onDeleted?.(post.id);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not delete this post.');
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/lc/feed?post=${post.id}`;
    if (navigator.share) {
      await navigator.share({ title: 'LConnect post', url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Link copied');
      window.setTimeout(() => setNotice(''), 1800);
    } catch {
      setNotice('');
    }
  };

  return (
    <article className="card p-4 sm:p-5">
      {error && <p className="mb-3 text-xs text-rose-600">{error}</p>}

      <div className="flex items-start justify-between gap-3">
        <div className="relative flex min-w-0 items-center gap-3">
          <button type="button" disabled={!canOpenProfile} onClick={() => canOpenProfile && setPreview((v) => !v)}>
            {post.isAnonymous ? (
              <MaskIcon className="h-10 w-10" title="Anonymous profile" />
            ) : (
              <img src={post.author?.avatar || '/avatars/avatar-1.svg'} alt="" className="h-10 w-10 rounded-full" />
            )}
          </button>
          <div className="min-w-0">
            <button
              type="button"
              disabled={!canOpenProfile}
              onClick={() => canOpenProfile && setPreview((v) => !v)}
              className="truncate text-sm font-bold text-slate-900"
            >
              {authorName}
            </button>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span>{formatDate(post.createdAt)}</span>
              <span>{POST_TYPE_LABELS[post.postType]}</span>
              {post.visibility === 'private' && (
                <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> Only me</span>
              )}
              {post.visibility === 'connections' && (
                <span className="inline-flex items-center gap-1"><UserRoundCheck className="h-3 w-3" /> Followers &amp; following</span>
              )}
            </div>
          </div>
          {preview && canOpenProfile && <ProfilePopover user={post.author} onClose={() => setPreview(false)} />}
        </div>

        <div className="flex shrink-0 items-center">
          {post.isOwner ? (
            <>
              <button type="button" onClick={() => setEditing((v) => !v)} aria-label="Edit post" className="rounded-lg p-2 text-slate-400 hover:text-slate-700">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setConfirmDelete(true)} aria-label="Delete post" className="rounded-lg p-2 text-slate-400 hover:text-rose-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setReport(true)} aria-label="Report post" className="rounded-lg p-2 text-slate-400 hover:text-slate-700">
              <Flag className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {editing ? (
        <div className="mt-3 space-y-2">
          <textarea
            rows={5}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={3000}
            className="input-field resize-y overflow-hidden"
            style={{ scrollbarWidth: 'none' }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setEditMask((v) => !v)} className={`btn-secondary !py-1.5 !text-xs ${editMask ? '!text-brand-600' : ''}`}>
              <MaskIcon className="h-5 w-5" />
              {editMask ? 'Name hidden' : 'Show my name'}
            </button>
            <select value={editVisibility} onChange={(e) => setEditVisibility(e.target.value)} className="btn-secondary !py-1.5 !text-xs">
              <option value="public">Everyone</option>
              <option value="connections">Followers &amp; following</option>
              <option value="private">Only me</option>
            </select>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={cancelEdit} className="btn-secondary !py-1.5 !text-xs">Cancel</button>
              <button type="button" onClick={save} disabled={editContent.trim().length < 5} className="btn-primary !py-1.5 !text-xs">Save</button>
            </div>
          </div>
        </div>
      ) : (
        <ExpandableText text={post.content} maxHeight={360} className="mt-4 text-sm leading-6 text-slate-800" />
      )}

      {post.externalUrl && (
        <a href={post.externalUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex max-w-full items-center gap-1 text-xs text-brand-600">
          <ExternalLink className="h-4 w-4" />
          <span className="truncate">{post.externalUrl}</span>
        </a>
      )}

      {post.hashtags?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {post.hashtags.map((tag) => (
            <button key={tag} type="button" onClick={() => onHashtagClick?.(tag)} className="text-xs text-brand-600">#{tag}</button>
          ))}
        </div>
      )}

      <ReactionBar
        summary={summary}
        viewerReactions={reactions}
        commentCount={commentCount}
        masked={maskReactions}
        onToggleMask={() => setMaskReactions((v) => !v)}
        onReact={react}
        onOpenComments={() => setShowComments((v) => !v)}
        onOpenReactors={() => setShowReactors(true)}
        onShare={share}
      />

      {notice && <p className="mt-1 text-[11px] text-emerald-600">{notice}</p>}

      {showComments && (
        <CommentsSection
          postId={post.id}
          highlightCommentId={highlightCommentId}
          onCountChange={(delta) => setCommentCount((c) => Math.max(0, c + delta))}
        />
      )}

      <ReactorsModal open={showReactors} postId={post.id} initialSummary={summary} onClose={() => setShowReactors(false)} />
      <ReportModal isOpen={report} endpoint={`/posts/${post.id}/report`} title="Report post" onClose={() => setReport(false)} />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete post"
        message="This post, its comments and reactions will be removed for everyone. This cannot be undone."
        confirmLabel="Delete"
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
    </article>
  );
}
