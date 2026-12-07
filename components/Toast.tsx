'use client';

interface ToastProps {
  message: string | null;
}

export default function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div className="toast-msg show" id="toast-notification" role="status" aria-live="polite">
      <i className="fa-solid fa-circle-check" style={{ color: 'var(--gold-primary)' }} />
      <span>{message}</span>
    </div>
  );
}
