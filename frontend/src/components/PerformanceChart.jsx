import { useId, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const COLORS = ['var(--tm-accent)', 'var(--tm-text)', '#7a7a7a', '#5ac8fa', '#8e8e93', '#333333'];

export default function PerformanceChart({ seriesList = [], labels = [], height = 240 }) {
  const containerRef = useRef(null);
  const gradId = useId().replace(/:/g, '');
  const [activeIndex, setActiveIndex] = useState(null);

  useGSAP(
    () => {
      if (!labels.length || !seriesList.length) return;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const paths = containerRef.current?.querySelectorAll('.tm-chart-line');
        if (!paths?.length) return;
        paths.forEach((pathEl) => {
          const totalLen = typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 0;
          if (totalLen > 0) {
            gsap.fromTo(
              pathEl,
              { strokeDasharray: totalLen, strokeDashoffset: totalLen },
              {
                strokeDashoffset: 0,
                duration: 0.8,
                ease: 'power2.out',
                clearProps: 'strokeDasharray,strokeDashoffset',
              }
            );
          }
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [labels, seriesList] }
  );

  if (!labels.length || !seriesList.length) {
    return (
      <div className="saas-subcard flex h-48 items-center justify-center text-sm text-[var(--tm-muted)]">
        Not enough test data to display a progress chart yet.
      </div>
    );
  }

  const width = 640;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx) => {
    if (labels.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (labels.length - 1)) * plotW;
  };

  const getY = (val) => {
    const clamped = Math.max(0, Math.min(100, Number(val) || 0));
    return padTop + plotH - (clamped / 100) * plotH;
  };

  const yTicks = [0, 25, 50, 75, 100];
  const colWidth = labels.length > 1 ? plotW / (labels.length - 1) : plotW;

  const activeLabel = activeIndex !== null ? labels[activeIndex] : null;
  const activeValues =
    activeIndex !== null
      ? seriesList
          .map((series, sIdx) => ({
            name: series.name,
            color: series.color || COLORS[sIdx % COLORS.length],
            val: series.points?.[activeIndex],
          }))
          .filter((item) => item.val !== null && item.val !== undefined)
      : [];

  return (
    <div ref={containerRef} className="w-full" onMouseLeave={() => setActiveIndex(null)}>
      {/* Interactive Scrub Readout Header */}
      <div className="saas-subcard mb-3 flex min-h-[36px] flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs">
        {activeLabel ? (
          <>
            <span className="font-semibold text-[var(--tm-accent)]">{activeLabel}</span>
            <div className="font-data flex flex-wrap items-center gap-3">
              {activeValues.length ? (
                activeValues.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center gap-1.5 text-[var(--tm-text)]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[var(--tm-muted)]">{item.name}:</span>
                    <span className="font-bold">{item.val}%</span>
                  </span>
                ))
              ) : (
                <span className="text-[var(--tm-muted)]">No marks recorded</span>
              )}
            </div>
          </>
        ) : (
          <span className="text-[var(--tm-muted)]">
            Hover or focus any data point to inspect exact test scores.
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[420px]"
          role="img"
          aria-label="Test performance progress chart"
        >
          <defs>
            <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--tm-accent)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--tm-accent)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--tm-border)"
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--tm-faint)"
                  fontSize="11"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {activeIndex !== null && (
            <line
              x1={getX(activeIndex)}
              y1={padTop}
              x2={getX(activeIndex)}
              y2={padTop + plotH}
              stroke="var(--tm-accent)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.7"
            />
          )}

          {labels.map((label, idx) => {
            const x = getX(idx);
            const shortLabel = label.length > 16 ? `${label.slice(0, 15)}…` : label;
            const isActive = activeIndex === idx;
            return (
              <text
                key={`${label}-${idx}`}
                x={x}
                y={height - 14}
                textAnchor="middle"
                fill={isActive ? 'var(--tm-accent)' : 'var(--tm-faint)'}
                fontSize="11"
                fontWeight={isActive ? '700' : '500'}
              >
                {shortLabel}
              </text>
            );
          })}

          {seriesList.map((series, sIdx) => {
            const color = series.color || COLORS[sIdx % COLORS.length];
            const validPoints = series.points
              .map((val, idx) =>
                val === null || val === undefined
                  ? null
                  : { x: getX(idx), y: getY(val), val, idx }
              )
              .filter(Boolean);

            if (validPoints.length === 0) return null;

            const pathD = validPoints
              .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
              .join(' ');

            const areaD =
              sIdx === 0 && validPoints.length > 1
                ? `${pathD} L ${validPoints[validPoints.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${validPoints[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
                : null;

            return (
              <g key={series.name}>
                {areaD && <path d={areaD} fill={`url(#area-${gradId})`} />}
                {validPoints.length > 1 && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="tm-chart-line"
                  />
                )}
                {validPoints.map((pt, pIdx) => {
                  const isActive = activeIndex === pt.idx;
                  return (
                    <g key={pIdx}>
                      {isActive && (
                        <circle cx={pt.x} cy={pt.y} r="9" fill={color} opacity="0.22" />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? '6' : '4'}
                        fill={color}
                        stroke="var(--tm-surface)"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        textAnchor="middle"
                        fill={isActive ? color : 'var(--tm-text)'}
                        fontSize="10"
                        fontWeight="600"
                      >
                        {pt.val}%
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {labels.map((label, idx) => {
            const x = getX(idx);
            const hitX = Math.max(padLeft - 10, x - colWidth / 2);
            const hitW =
              labels.length === 1 ? plotW : Math.min(width - padRight + 10 - hitX, colWidth);
            return (
              <rect
                key={`hit-${label}-${idx}`}
                x={hitX}
                y={padTop}
                width={Math.max(24, hitW)}
                height={plotH + 24}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`Inspect test ${label}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                className="cursor-pointer outline-none"
              />
            );
          })}
        </svg>
      </div>

      <div className="saas-divider mt-3 flex flex-wrap gap-4 pt-3">
        {seriesList.map((series, sIdx) => {
          const color = series.color || COLORS[sIdx % COLORS.length];
          return (
            <div key={series.name} className="flex items-center gap-2 text-xs text-[var(--tm-muted)]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="font-medium text-[var(--tm-text)]">{series.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
