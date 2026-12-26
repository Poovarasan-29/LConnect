import { Loader2 } from 'lucide-react';

/**
 * Shared submit button enforcing loading state and preventing rapid duplicate submissions.
 */
export default function LoadingButton({
  loading = false,
  disabled = false,
  loadingText = 'Please wait...',
  children,
  className = 'btn-primary',
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={className}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{loading ? loadingText : children}</span>
    </button>
  );
}
