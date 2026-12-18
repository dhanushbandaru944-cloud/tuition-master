const COLORS = ['#D4AF37', '#8FD19E', '#E8985E', '#8DC6D9', '#F4F1E6', '#EB7B6B'];

export default function PerformanceChart({ seriesList = [], labels = [], height = 240 }) {
  if (!labels.length || !seriesList.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[rgba(244,241,230,0.3)] text-sm text-[#B8C4B9]">
        Not enough test data to display a progress chart yet.
      </div>
    );
  }

  const width = 640;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 20;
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

  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[420px]"
          role="img"
          aria-label="Test performance progress chart"
        >
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(244, 241, 230, 0.18)"
                  strokeDasharray={tick === 0 ? undefined : '4 5'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#B8C4B9] text-[11px]"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {labels.map((label, idx) => {
            const x = getX(idx);
            const shortLabel = label.length > 16 ? `${label.slice(0, 15)}…` : label;
            return (
              <text
                key={`${label}-${idx}`}
                x={x}
                y={height - 14}
                textAnchor="middle"
                className="fill-[#B8C4B9] text-[11px]"
              >
                {shortLabel}
              </text>
            );
          })}

          {seriesList.map((series, sIdx) => {
            const color = series.color || COLORS[sIdx % COLORS.length];
            const validPoints = series.points
              .map((val, idx) =>
                val === null || val === undefined ? null : { x: getX(idx), y: getY(val), val }
              )
              .filter(Boolean);

            if (validPoints.length === 0) return null;

            const pathD = validPoints
              .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
              .join(' ');

            return (
              <g key={series.name}>
                {validPoints.length > 1 && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {validPoints.map((pt, pIdx) => (
                  <g key={pIdx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="5"
                      fill={color}
                      stroke="#1E3329"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 9}
                      textAnchor="middle"
                      className="fill-[#F4F1E6] text-[10px] font-semibold"
                    >
                      {pt.val}%
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="chalk-divider mt-3 flex flex-wrap gap-4 pt-3">
        {seriesList.map((series, sIdx) => {
          const color = series.color || COLORS[sIdx % COLORS.length];
          return (
            <div key={series.name} className="flex items-center gap-2 text-xs text-[#B8C4B9]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="font-medium text-[#F4F1E6]">{series.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
