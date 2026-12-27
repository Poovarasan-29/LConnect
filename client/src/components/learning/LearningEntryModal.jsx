import { useEffect, useRef, useState } from 'react';
import { Globe, Lock, Plus, Trash2, X } from 'lucide-react';
import LoadingButton from '../common/LoadingButton.jsx';
import { LEARNING_CATEGORIES, getTodayString } from '../../constants/learning.js';

const createEmptyForm = () => ({
  title: '',
  description: '',
  category: LEARNING_CATEGORIES[0],
  learningDate: getTodayString(),
  timeSpentMinutes: '',
  keyTakeaways: '',
  referenceUrls: [],
  visibility: 'public',
});

export default function LearningEntryModal({ isOpen, initialEntry = null, onClose, onSave }) {
  const isEdit = Boolean(initialEntry?.id);
  const submittingRef = useRef(false);

  const [values, setValues] = useState(createEmptyForm);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialEntry) {
      setValues({
        title: initialEntry.title || '',
        description: initialEntry.description || '',
        category: initialEntry.category || LEARNING_CATEGORIES[0],
        learningDate: initialEntry.learningDate || getTodayString(),
        timeSpentMinutes: initialEntry.timeSpentMinutes ?? '',
        keyTakeaways: initialEntry.keyTakeaways || '',
        referenceUrls: Array.isArray(initialEntry.referenceUrls) ? initialEntry.referenceUrls : [],
        visibility: initialEntry.visibility || 'private',
      });
    } else {
      setValues(createEmptyForm());
    }
    setUrlInput('');
    setError('');
  }, [isOpen, initialEntry]);

  if (!isOpen) return null;

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        setError('Reference URLs must start with http:// or https://');
        return;
      }
    } catch {
      setError('Please enter a valid reference URL.');
      return;
    }

    if (values.referenceUrls.length >= 5) {
      setError('You can attach up to 5 reference URLs.');
      return;
    }
    if (values.referenceUrls.includes(trimmed)) {
      setUrlInput('');
      return;
    }

    setValues((prev) => ({ ...prev, referenceUrls: [...prev.referenceUrls, trimmed] }));
    setUrlInput('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (values.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (values.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }
    if (values.timeSpentMinutes !== '') {
      const mins = Number(values.timeSpentMinutes);
      if (!Number.isInteger(mins) || mins < 1 || mins > 1440) {
        setError('Time spent must be a whole number between 1 and 1440 minutes.');
        return;
      }
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      await onSave({
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        learningDate: values.learningDate,
        timeSpentMinutes: values.timeSpentMinutes === '' ? null : Number(values.timeSpentMinutes),
        keyTakeaways: values.keyTakeaways.trim(),
        referenceUrls: values.referenceUrls,
        visibility: values.visibility,
      });
      onClose();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not save learning entry.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            {isEdit ? 'Edit Learning Entry' : 'Log Daily Learning'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="entry-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Topic / Title *
            </label>
            <input
              id="entry-title"
              type="text"
              value={values.title}
              onChange={(e) => setValues((p) => ({ ...p, title: e.target.value }))}
              disabled={submitting}
              maxLength={140}
              placeholder="e.g., Understanding Docker Bridge Networks"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="entry-category" className="block text-sm font-medium text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                id="entry-category"
                value={values.category}
                onChange={(e) => setValues((p) => ({ ...p, category: e.target.value }))}
                disabled={submitting}
                className="input-field"
              >
                {LEARNING_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="entry-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                Learning Date *
              </label>
              <input
                id="entry-date"
                type="date"
                value={values.learningDate}
                onChange={(e) => setValues((p) => ({ ...p, learningDate: e.target.value }))}
                disabled={submitting}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="entry-minutes" className="block text-sm font-medium text-slate-700 mb-1.5">
                Time Spent (min)
              </label>
              <input
                id="entry-minutes"
                type="number"
                min="1"
                max="1440"
                value={values.timeSpentMinutes}
                onChange={(e) => setValues((p) => ({ ...p, timeSpentMinutes: e.target.value }))}
                disabled={submitting}
                placeholder="e.g. 45"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="entry-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description *
            </label>
            <textarea
              id="entry-desc"
              rows={4}
              value={values.description}
              onChange={(e) => setValues((p) => ({ ...p, description: e.target.value }))}
              disabled={submitting}
              maxLength={3000}
              placeholder="Summarize what you practiced, learned, or debugged today..."
              className="input-field resize-y"
            />
          </div>

          <div>
            <label htmlFor="entry-takeaways" className="block text-sm font-medium text-slate-700 mb-1.5">
              Key Takeaways
            </label>
            <textarea
              id="entry-takeaways"
              rows={2}
              value={values.keyTakeaways}
              onChange={(e) => setValues((p) => ({ ...p, keyTakeaways: e.target.value }))}
              disabled={submitting}
              maxLength={1500}
              placeholder="Bullet points or main insights you want to remember"
              className="input-field resize-y"
            />
          </div>

          <div>
            <label htmlFor="entry-url" className="block text-sm font-medium text-slate-700 mb-1.5">
              Links you used
            </label>
            <div className="flex gap-2">
              <input
                id="entry-url"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={submitting}
                placeholder="https://docs.example.com/..."
                className="input-field"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                disabled={submitting || values.referenceUrls.length >= 5}
                className="btn-secondary shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            {values.referenceUrls.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {values.referenceUrls.map((url) => (
                  <li
                    key={url}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                  >
                    <span className="truncate">{url}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setValues((p) => ({
                          ...p,
                          referenceUrls: p.referenceUrls.filter((item) => item !== url),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600"
                      aria-label="Remove URL"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">Visibility</span>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { value: 'private', label: 'Only me', desc: 'Only visible to you', icon: Lock },
                { value: 'connections', label: 'Connections', desc: 'Followers and following', icon: Globe },
                { value: 'public', label: 'Everyone', desc: 'Shown to all learners', icon: Globe },
              ].map(({ value, label, desc, icon: Icon }) => {
                const active = values.visibility === value;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={submitting}
                    onClick={() => setValues((p) => ({ ...p, visibility: value }))}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`mt-0.5 h-4 w-4 ${active ? 'text-brand-600' : 'text-slate-400'}`} />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{label}</p>
                      <p className="text-[11px] text-slate-500">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
              Cancel
            </button>
            <LoadingButton
              type="submit"
              loading={submitting}
              loadingText={isEdit ? 'Saving...' : 'Logging...'}
              disabled={submitting || values.title.trim().length < 3 || values.description.trim().length < 10 || !values.learningDate}
              className="btn-primary"
            >
              {isEdit ? 'Save Changes' : 'Log Learning Entry'}
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  );
}
