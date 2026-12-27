import { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import api from '../../services/api.js';
import { POST_TYPE_LABELS } from '../../constants/assets.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LoadingButton from '../common/LoadingButton.jsx';
import MaskIcon from '../common/MaskIcon.jsx';

const HASHTAG_AT_CARET = /(^|\s)#([A-Za-z0-9_][A-Za-z0-9_-]{0,29})$/;

const confirmedTagsIn = (content, confirmedTags) => confirmedTags.filter((tag) => {
  const pattern = new RegExp(`(^|\\s)#${tag}(?=$|\\s|[.,!?;:])`, 'i');
  return pattern.test(content);
}).slice(0, 8);

export default function CreatePostBox({
  onCreated,
  endpoint = '/posts',
  placeholder = 'Share what you learned, ask a question, or post a useful resource...',
}) {
  const { user } = useAuth();
  const lock = useRef(false);
  const inputRef = useRef(null);
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('learning_update');
  const [confirmedTags, setConfirmedTags] = useState([]);
  const [hashtagPrompt, setHashtagPrompt] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [visibility, setVisibility] = useState('public');
  const [focused, setFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const valid = content.trim().length >= 5;
  const expanded = focused || content.length > 0;

  const updateHashtagPrompt = (value, caret) => {
    const match = value.slice(0, caret).match(HASHTAG_AT_CARET);
    if (!match) {
      setHashtagPrompt(null);
      return;
    }

    const tag = match[2];
    const normalized = tag.toLowerCase();
    if (confirmedTags.includes(normalized)) {
      setHashtagPrompt(null);
      return;
    }

    setHashtagPrompt({ start: caret - tag.length - 1, end: caret, tag });
  };

  const changeContent = (event) => {
    const { value, selectionStart } = event.target;
    setContent(value);
    updateHashtagPrompt(value, selectionStart);
  };

  const confirmHashtag = () => {
    if (!hashtagPrompt) return;
    const normalized = hashtagPrompt.tag.toLowerCase();
    const nextContent = `${content.slice(0, hashtagPrompt.start)}#${normalized}${content.slice(hashtagPrompt.end)}`;
    const nextCaret = hashtagPrompt.start + normalized.length + 1;
    setContent(nextContent);
    setConfirmedTags((current) => current.includes(normalized) ? current : [...current, normalized].slice(0, 8));
    setHashtagPrompt(null);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && hashtagPrompt) {
      event.preventDefault();
      setHashtagPrompt(null);
    } else if (event.key === 'Enter' && hashtagPrompt) {
      event.preventDefault();
      confirmHashtag();
    }
  };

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
        hashtags: confirmedTagsIn(content, confirmedTags),
        isAnonymous,
        visibility,
      });
      setContent('');
      setConfirmedTags([]);
      setHashtagPrompt(null);
      setIsAnonymous(false);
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

      <div className="flex min-w-0 items-start gap-3">
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          {isAnonymous ? (
            <MaskIcon className="h-9 w-9 sm:h-10 sm:w-10" title="Anonymous profile" />
          ) : (
            <img src={user?.avatar || '/avatars/avatar-1.svg'} alt="Your profile" className="h-9 w-9 rounded-full sm:h-10 sm:w-10" />
          )}
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setIsAnonymous((value) => !value)}
            title={isAnonymous ? 'Your name is hidden on this post' : 'Post with your name hidden'}
            aria-label={isAnonymous ? 'Post anonymously: on' : 'Post anonymously: off'}
            aria-pressed={isAnonymous}
            className={`rounded-full p-0.5 transition hover:ring-2 hover:ring-slate-200 ${isAnonymous ? 'bg-brand-100 ring-2 ring-brand-500' : 'opacity-60'}`}
          >
            <MaskIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="relative min-w-0 flex-1">
          <textarea
            ref={inputRef}
            rows={expanded ? 3 : 2}
            maxLength={3000}
            value={content}
            onChange={changeContent}
            onKeyDown={handleKeyDown}
            onClick={(event) => updateHashtagPrompt(event.currentTarget.value, event.currentTarget.selectionStart)}
            onFocus={(event) => {
              setFocused(true);
              updateHashtagPrompt(event.currentTarget.value, event.currentTarget.selectionStart);
            }}
            onBlur={() => {
              setFocused(false);
              setHashtagPrompt(null);
            }}
            placeholder={placeholder}
            className="input-field resize-y"
          />
          {hashtagPrompt && (
            <div className="absolute left-2 right-2 top-full z-30 mt-1 flex flex-wrap items-center gap-1.5 rounded-xl border border-brand-200 bg-white p-2 text-[11px] shadow-lg sm:right-auto">
              <span className="text-slate-600">Make <strong className="text-brand-600">#{hashtagPrompt.tag.toLowerCase()}</strong> a tag?</span>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={confirmHashtag} className="rounded-lg bg-brand-600 px-2 py-1 font-semibold text-white">Add tag</button>
              <span className="text-slate-400">Enter to add · Space or Esc for normal text</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select value={postType} onChange={(e) => setPostType(e.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold">
          {Object.entries(POST_TYPE_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>

        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          aria-label="Post visibility"
          className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"
        >
          <option value="public">Everyone</option>
          <option value="connections">Followers &amp; following</option>
          <option value="private">Only me</option>
        </select>

        <span className="ml-auto flex items-center gap-3">
          <span className="text-[11px] text-slate-400">{content.length}/3000</span>
          <LoadingButton type="submit" disabled={!valid} loading={submitting} loadingText="Publishing..." className="btn-primary !px-3 !py-2 !text-xs">
            <Send className="h-4 w-4" />
            Publish
          </LoadingButton>
        </span>
      </div>

      {confirmedTagsIn(content, confirmedTags).length > 0 && (
        <p className="text-[11px] text-brand-600">Tags: {confirmedTagsIn(content, confirmedTags).map((tag) => `#${tag}`).join(' ')}</p>
      )}
      {isAnonymous && <p className="text-[11px] text-slate-500">Your name and photo stay hidden. You will still see that this post is yours.</p>}
    </form>
  );
}
