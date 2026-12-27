import { useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';
import LoadingButton from './LoadingButton.jsx';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onClose,
}) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const confirm = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await onConfirm?.();
      onClose?.();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      title={title}
      size="sm"
      onClose={busy ? () => {} : onClose}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className="btn-secondary !py-2 !text-xs">{cancelLabel}</button>
          <LoadingButton
            onClick={confirm}
            loading={busy}
            loadingText="Working..."
            className={`!py-2 !text-xs ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
          >
            {confirmLabel}
          </LoadingButton>
        </>
      }
    >
      <div className="flex gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-600'}`}>
          <AlertTriangle className="h-4 w-4" />
        </span>
        <p className="text-sm leading-6 text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}
