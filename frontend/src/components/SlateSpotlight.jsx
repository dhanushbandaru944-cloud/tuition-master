import { useRef } from 'react';

/**
 * Interactive surface with subtle radial pointer spotlight sheen.
 * Updates CSS custom properties directly to avoid per-frame React re-renders.
 */
export default function SlateSpotlight({ as: Tag = 'div', className = '', children, ...props }) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spotlight-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spotlight-y', `${e.clientY - rect.top}px`);
  };

  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`saas-spotlight ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
