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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className={`wood-frame w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-xl text-[#F4F1E6]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-dashed border-[rgba(244,241,230,0.3)] bg-[#233B30] px-6 py-4">
          <div>
            <h3 className="font-chalk text-2xl leading-tight text-[#F4F1E6]">{title}</h3>
            {subtitle && <p className="mt-1 text-xs text-[#B8C4B9]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.28)] text-[#B8C4B9] transition hover:border-[#D4AF37] hover:text-[#F4F1E6]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
