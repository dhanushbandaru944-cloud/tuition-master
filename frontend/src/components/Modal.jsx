import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        data-lenis-prevent
        className={`saas-card animate-modal-in w-full ${maxWidth} max-h-[90vh] overflow-y-auto text-[var(--tm-text)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--tm-border)] bg-[var(--tm-surface)] px-6 py-4">
          <div>
            <h3 className="font-display text-xl font-bold leading-tight text-[var(--tm-text)]">
              {title}
            </h3>
            {subtitle && <p className="mt-1 text-xs text-[var(--tm-muted)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[var(--tm-border)] text-[var(--tm-muted)] transition hover:border-[var(--tm-border-strong)] hover:bg-[var(--tm-surface-elevated)] hover:text-[var(--tm-text)]"
            aria-label="Close modal"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
