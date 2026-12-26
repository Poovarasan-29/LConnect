import { useRef, useState } from 'react';
import { EyeOff, Link2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { POST_TYPE_LABELS } from '../../constants/assets.js';
import LoadingButton from '../common/LoadingButton.jsx';

export default function CreatePostBox({ onCreated, endpoint = '/posts', placeholder = 'Share what you learned today, ask a question, or post a resource...' }) {
  const submittingRef = useRef(false);
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState('learning_update');
  const [externalUrl, setExternalUrl] = useState('');
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (content.trim().length < 5) {
      setError('Write at least 5 characters before publishing.');
      return;
    }

    const hashtags = hashtagsInput
      .split(/[,\s]+/)
      .map((t) => t.trim().replace(/^#+/, ''))
      .filter(Boolean)
      .slice(0, 8);

    submittingRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const res = await api.post(endpoint, {
        content: content.trim(),
        postType,
        externalUrl: externalUrl.trim(),
        hashtags,
        isAnonymous,
      });
      toast.success(isAnonymous ? 'Posted anonymously as Guest.' : 'Post published!');
      setContent('');
      setExternalUrl('');
      setHashtagsInput('');
      setIsAnonymous(false);
      setShowExtras(false);
      if (onCreated && res.data?.data?.post) {
        onCreated(res.data.data.post);
      }
    } catch (err) {
      setError(err.friendlyMessage || 'Could not publish post.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-3.5">
      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <select
          value={postType}
          onChange={(e) => setPostType(e.target.value)}
          disabled={submitting}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          {Object.entries(POST_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span className="text-[11px] text-slate-400">{content.length} / 3000</span>
      </div>

      <textarea
        rows={3}
        maxLength={3000}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setError('');
        }}
        disabled={submitting}
        placeholder={placeholder}
        className="input-field resize-y"
      />

      {showExtras && (
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            disabled={submitting}
            placeholder="Optional external URL (https://...)"
            className="input-field !py-2 text-xs"
          />
          <input
            type="text"
            value={hashtagsInput}
            onChange={(e) => setHashtagsInput(e.target.value)}
            disabled={submitting}
            placeholder="Hashtags: mern, docker, dsa"
            className="input-field !py-2 text-xs"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-100">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              disabled={submitting}
              className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
            />
            <EyeOff className="h-3.5 w-3.5 text-slate-500" />
            <span>Post anonymously</span>
          </label>

          <button
            type="button"
            onClick={() => setShowExtras((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-brand-600"
          >
            <Link2 className="h-3.5 w-3.5" />
            {showExtras ? 'Hide link & tags' : 'Add link / tags'}
          </button>
        </div>

        <LoadingButton
          type="submit"
          loading={submitting}
          loadingText="Publishing..."
          className="btn-primary !py-2 !px-4 !text-xs"
        >
          <Send className="h-3.5 w-3.5 inline mr-1" />
          Publish
        </LoadingButton>
      </div>

      {isAnonymous && (
        <p className="rounded-xl bg-slate-900 px-3.5 py-2 text-[11px] text-slate-200">
          Your name and profile will appear as <strong>Guest</strong> to other learners.
          Your real identity is stored internally solely for authorized admin moderation.
        </p>
      )}
    </form>
  );
}
