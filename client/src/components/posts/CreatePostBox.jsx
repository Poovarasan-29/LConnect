import { useRef, useState } from 'react';
import { Send, VenetianMask } from 'lucide-react';
import api from '../../services/api.js';
import { POST_TYPE_LABELS } from '../../constants/assets.js';
import LoadingButton from '../common/LoadingButton.jsx';

export default function CreatePostBox({
  onCreated,
  endpoint = '/posts',
  placeholder = 'Share what you learned, ask a question, or post a useful resource...',
}) {
  const lock = useRef(false);
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('learning_update');
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [visibility, setVisibility] = useState('public');
  const [showTags, setShowTags] = useState(false);
  const [focused, setFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const valid = content.trim().length >= 5;
  const expanded = focused || content.length > 0;

  const submit = async (e) => {
    e.preventDefault();
    if (lock.current || !valid) return;
    lock.current = true;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post(endpoint, {
        content: content.trim(),
        postType,
        hashtags: hashtagsInput.split(/[,\s]+/).map((v) => v.replace(/^#+/, '')).filter(Boolean).slice(0, 8),
        isAnonymous,
        visibility,
      });
      setContent('');
      setHashtagsInput('');
      setIsAnonymous(false);
      setShowTags(false);
      onCreated?.(res.data?.data?.post);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not publish post.');
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-3 p-4 sm:p-5">
      {error && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}

      <div className="relative">
        <textarea
          rows={expanded ? 3 : 2}
          maxLength={3000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="input-field resize-y pr-11"
        />
        {expanded && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setIsAnonymous((v) => !v)}
            title={isAnonymous ? 'Your name is hidden on this post' : 'Hide my name on this post'}
            aria-pressed={isAnonymous}
            className={`absolute right-2.5 top-2.5 rounded-lg p-1.5 transition hover:bg-slate-100 ${isAnonymous ? 'text-brand-600' : 'text-slate-400'}`}
          >
            <VenetianMask className="h-4 w-4" />
          </button>
        )}
      </div>

      {showTags && (
        <input value={hashtagsInput} onChange={(e) => setHashtagsInput(e.target.value)} placeholder="Tags: java, react" className="input-field !py-2 text-xs" />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <select value={postType} onChange={(e) => setPostType(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold">
          {Object.entries(POST_TYPE_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>

        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          aria-label="Post visibility"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"
        >
          <option value="public">Everyone</option>
          <option value="connections">Followers &amp; following</option>
          <option value="private">Only me</option>
        </select>

        <button type="button" onClick={() => setShowTags((v) => !v)} className="rounded-xl px-2 py-2 text-xs text-slate-500 hover:bg-slate-100">
          Tags
        </button>

        <span className="ml-auto flex items-center gap-3">
          <span className="text-[11px] text-slate-400">{content.length}/3000</span>
          <LoadingButton type="submit" disabled={!valid} loading={submitting} loadingText="Publishing..." className="btn-primary !py-2 !text-xs">
            <Send className="h-4 w-4" />
            Publish
          </LoadingButton>
        </span>
      </div>

      {isAnonymous && <p className="text-[11px] text-slate-500">Your name and photo stay hidden. You will still see that this post is yours.</p>}
    </form>
  );
}
