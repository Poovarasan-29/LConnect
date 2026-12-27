import { useRef, useState } from 'react';
import api from '../../services/api.js';
import Modal from '../common/Modal.jsx';
import LoadingButton from '../common/LoadingButton.jsx';

const CATEGORIES = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'inappropriate_content', label: 'Inappropriate content' },
  { value: 'fraud', label: 'Fraud' },
  { value: 'copyright_violation', label: 'Copyright violation' },
  { value: 'other', label: 'Other' },
];

export default function ReportModal({ isOpen, endpoint, title = 'Report content', onClose }) {
  const lock = useRef(false);
  const [category, setCategory] = useState('spam');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setSubmitting(true);
    setError('');
    try {
      await api.post(endpoint, { category, reason: reason.trim() });
      setReason('');
      setCategory('spam');
      onClose();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not send this report.');
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal open={isOpen} title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{error}</p>}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">What is wrong?</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} disabled={submitting} className="input-field">
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">Anything else we should know?</label>
          <textarea
            rows={3}
            maxLength={1000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={submitting}
            placeholder="Share any details that help us review this."
            className="input-field resize-y"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary !py-2 !text-xs">Cancel</button>
          <LoadingButton type="submit" loading={submitting} loadingText="Sending..." className="btn-danger !py-2 !text-xs">Send report</LoadingButton>
        </div>
      </form>
    </Modal>
  );
}
