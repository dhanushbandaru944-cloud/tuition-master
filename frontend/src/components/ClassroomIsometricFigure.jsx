import { useEffect, useState } from 'react';

const LAYERS = [
  {
    id: 'tests',
    label: 'Exam Analytics & Class Ranks',
    detail: 'Tie-aware live rankings and batch vs. student score trajectories',
    badge: 'ANALYTICS',
  },
  {
    id: 'fees',
    label: 'Billing & Printable Receipts',
    detail: 'Monthly fee tracking, TM-YYYY-XXXX invoices, and WhatsApp nudges',
    badge: 'LEDGER',
  },
  {
    id: 'attendance',
    label: 'Daily Roll Call & Alerts',
    detail: 'One-tap Present, Late & Absent marking with <75% risk alerts',
    badge: 'LIVE OPS',
  },
];

/**
 * Pointer-reactive isometric diagram styled with Apple's single Action Blue accent
 * and crisp monochrome tiles. Designed to rest inside dark or light showcase tiles.
 */
export default function ClassroomIsometricFigure({ className = '', onDarkTile = false }) {
  const [activeIndex, setActiveIndex] = useState(2);
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => {
      setReducedMotion(e.matches);
      if (e.matches) setPointerShift({ x: 0, y: 0 });
    };
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!reducedMotion) {
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      setPointerShift({ x: nx * 8, y: ny * 6 });
    }

    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
    if (relY < 0.38) setActiveIndex(0);
    else if (relY < 0.65) setActiveIndex(1);
    else setActiveIndex(2);
  };

  const handlePointerLeave = () => {
    setPointerShift({ x: 0, y: 0 });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + LAYERS.length) % LAYERS.length);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % LAYERS.length);
    }
  };

  const activeLayer = LAYERS[activeIndex];
  const blue = onDarkTile ? '#2997ff' : 'var(--tm-accent)';
  const plateFill = onDarkTile ? '#2a2a2c' : 'var(--tm-surface)';
  const plateActiveFill = onDarkTile ? '#323236' : 'var(--tm-surface-elevated)';
  const lineBase = onDarkTile ? 'rgba(255,255,255,0.2)' : 'var(--tm-border)';
  const lineStrong = onDarkTile ? 'rgba(255,255,255,0.4)' : 'var(--tm-border-strong)';
  const inkText = onDarkTile ? '#ffffff' : 'var(--tm-text)';
  const mutedText = onDarkTile ? '#cccccc' : 'var(--tm-faint)';

  return (
    <div
      className={`rounded-[18px] border p-5 ${
        onDarkTile
          ? 'apple-product-shadow border-white/15 bg-[#252527] text-white'
          : 'apple-product-shadow border-[var(--tm-border)] bg-[var(--tm-surface)] text-[var(--tm-text)]'
      } ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="group"
      aria-label="Interactive TuitionMaster product architecture stack. Use arrow keys or hover to inspect layers."
    >
      <div
        className="mb-2 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: mutedText }}
      >
        <span>Architecture Stack</span>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          style={{
            color: blue,
            backgroundColor: onDarkTile ? 'rgba(41, 151, 255, 0.16)' : 'var(--tm-accent-soft)',
          }}
        >
          {activeLayer.badge}
        </span>
      </div>

      <svg
        viewBox="0 0 360 205"
        className="h-auto w-full select-none"
        role="img"
        aria-label={`${activeLayer.label}: ${activeLayer.detail}`}
      >
        <g stroke={lineBase} strokeWidth="1" strokeDasharray="3 4">
          <line x1="40" y1="108" x2="180" y2="36" />
          <line x1="180" y1="36" x2="320" y2="108" />
          <line x1="40" y1="108" x2="180" y2="180" />
          <line x1="180" y1="180" x2="320" y2="108" />
        </g>

        {[...LAYERS].reverse().map((layer, revIdx) => {
          const idx = LAYERS.length - 1 - revIdx;
          const isActive = idx === activeIndex;
          const stackOffset = idx * 34;
          const lift = isActive ? -11 : idx < activeIndex ? -4 : 3;
          const tx = pointerShift.x * (idx === 0 ? 0.8 : idx === 1 ? 0.45 : 0.2);
          const ty = stackOffset + lift + pointerShift.y * (idx === 0 ? 0.7 : 0.35);

          return (
            <g
              key={layer.id}
              onClick={() => setActiveIndex(idx)}
              style={{
                transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
                transition: reducedMotion
                  ? 'none'
                  : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                cursor: 'pointer',
              }}
            >
              <polygon
                points="180,22 308,74 180,126 52,74"
                fill={isActive ? plateActiveFill : plateFill}
                stroke={isActive ? blue : lineStrong}
                strokeWidth={isActive ? '1.8' : '1'}
                strokeLinejoin="round"
              />

              <polygon
                points="180,30 290,74 180,118 70,74"
                fill="none"
                stroke={isActive ? blue : lineBase}
                strokeOpacity={isActive ? 0.45 : 1}
                strokeWidth="0.9"
              />

              <line
                x1="126"
                y1="62"
                x2="216"
                y2="98"
                stroke={inkText}
                strokeOpacity={isActive ? 0.85 : 0.25}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <line
                x1="146"
                y1="54"
                x2="236"
                y2="90"
                stroke={isActive ? blue : mutedText}
                strokeOpacity={isActive ? 0.95 : 0.35}
                strokeWidth="1.2"
                strokeLinecap="round"
              />

              <circle cx="180" cy="74" r={isActive ? 4.5 : 3} fill={isActive ? blue : mutedText} />

              <polyline
                points={idx % 2 === 0 ? '275,61 312,61' : '85,61 48,61'}
                fill="none"
                stroke={isActive ? blue : lineStrong}
                strokeWidth="1.1"
                strokeDasharray={isActive ? undefined : '2 2'}
              />
              <circle
                cx={idx % 2 === 0 ? 315 : 45}
                cy="61"
                r="2.5"
                fill={isActive ? blue : mutedText}
              />
            </g>
          );
        })}
      </svg>

      <div
        className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
        style={{ borderColor: lineBase }}
      >
        <div className="min-w-0">
          <p className="font-display text-base font-semibold leading-tight" style={{ color: inkText }}>
            {activeLayer.label}
          </p>
          <p className="mt-0.5 truncate text-xs" style={{ color: mutedText }}>
            {activeLayer.detail}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {LAYERS.map((layer, idx) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="min-h-[32px] rounded-full px-2.5 text-[11px] font-semibold transition active:scale-95"
              style={{
                backgroundColor: idx === activeIndex ? '#0066cc' : 'transparent',
                color: idx === activeIndex ? '#ffffff' : mutedText,
                border: `1px solid ${idx === activeIndex ? '#0066cc' : lineStrong}`,
              }}
            >
              0{idx + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
