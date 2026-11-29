import React, { useMemo, useState } from 'react';
import { DonationRequest, Medicine } from '../types/lifedose';
import { getDaysUntilExpiry } from '../utils/expiry';

export const ExpiryHorizonChart: React.FC<{ medicines: Medicine[] }> = ({
  medicines,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const buckets = useMemo(() => {
    const groups = [
      { label: 'Expired', min: -9999, max: -1, color: '#B91C1C', units: 0, batches: 0 },
      { label: '0–14d', min: 0, max: 14, color: '#D97706', units: 0, batches: 0 },
      { label: '15–60d', min: 15, max: 60, color: '#8B72C7', units: 0, batches: 0 },
      { label: '61–120d', min: 61, max: 120, color: '#59418C', units: 0, batches: 0 },
      { label: '120d+', min: 121, max: 99999, color: '#15803D', units: 0, batches: 0 },
    ];
    medicines.forEach((m) => {
      const days = getDaysUntilExpiry(m.expiryDate);
      const bucket = groups.find((g) => days >= g.min && days <= g.max);
      if (bucket) {
        bucket.units += m.quantity;
        bucket.batches += 1;
      }
    });
    return groups;
  }, [medicines]);

  const maxUnits = Math.max(100, ...buckets.map((b) => b.units));

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 sm:gap-4 h-48 pt-6 pb-2">
        {buckets.map((bucket, idx) => {
          const heightPct = Math.max(8, Math.round((bucket.units / maxUnits) * 100));
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={bucket.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(isHovered ? null : idx)}
              className="flex-1 flex flex-col items-center justify-end h-full group focus:outline-none cursor-pointer"
              aria-label={`${bucket.label}: ${bucket.units} units across ${bucket.batches} batches`}
            >
              <span className="text-[11px] sm:text-xs font-mono font-semibold text-[#28223A] tabular-nums mb-1.5">
                {bucket.units}
              </span>
              <div className="w-full max-w-[52px] flex-1 flex items-end justify-center">
                <div
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: bucket.color,
                  }}
                  className={`w-full rounded-t-lg transition-all duration-200 ${
                    isHovered ? 'opacity-100 scale-[1.03]' : 'opacity-90 group-hover:opacity-100'
                  }`}
                />
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-[#5B536E] mt-2 whitespace-nowrap">
                {bucket.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 pt-2.5 border-t border-[#DCD1F5]/70 flex items-center justify-between text-xs text-[#5B536E] min-h-[28px]">
        {hoveredIdx !== null ? (
          <>
            <span className="font-medium text-[#28223A]">
              Window {buckets[hoveredIdx].label}
            </span>
            <span className="font-mono tabular-nums">
              {buckets[hoveredIdx].batches} batches · {buckets[hoveredIdx].units} units
            </span>
          </>
        ) : (
          <>
            <span>Stock distribution across expiry horizon</span>
            <span className="font-mono tabular-nums">
              {medicines.reduce((s, m) => s + m.quantity, 0)} total units
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export const CategoryAllocationChart: React.FC<{ medicines: Medicine[] }> = ({
  medicines,
}) => {
  const categories = useMemo(() => {
    const map = new Map<string, { units: number; value: number }>();
    medicines.forEach((m) => {
      const curr = map.get(m.category) || { units: 0, value: 0 };
      curr.units += m.quantity;
      curr.value += m.quantity * m.unitValueUsd;
      map.set(m.category, curr);
    });
    const arr = Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.units - a.units);
    const total = arr.reduce((sum, item) => sum + item.units, 0) || 1;
    return arr.map((item) => ({
      ...item,
      pct: Math.round((item.units / total) * 100),
    }));
  }, [medicines]);

  const colors = [
    '#59418C',
    '#8B72C7',
    '#6B52A3',
    '#A48FD8',
    '#43306E',
    '#B8A7E5',
    '#7960B3',
  ];

  return (
    <div className="space-y-3.5">
      {categories.map((cat, idx) => (
        <div key={cat.name} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
            <span className="font-medium text-[#28223A] truncate">{cat.name}</span>
            <span className="font-mono text-xs text-[#5B536E] tabular-nums whitespace-nowrap shrink-0">
              {cat.units} units · {cat.pct}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#FAF8FF] border border-[#DCD1F5]/60 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(4, cat.pct)}%`,
                backgroundColor: colors[idx % colors.length],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const WasteImpactTrendChart: React.FC<{
  donations: DonationRequest[];
}> = ({ donations }) => {
  const donatedUnitsTotal = donations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((sum, d) => sum + d.quantityDonated, 0);

  const months = [
    { label: 'Jun', donated: 210, disposed: 48 },
    { label: 'Jul', donated: 265, disposed: 42 },
    { label: 'Aug', donated: 290, disposed: 35 },
    { label: 'Sep', donated: 340, disposed: 29 },
    { label: 'Oct', donated: 385, disposed: 22 },
    { label: 'Nov', donated: Math.max(240, donatedUnitsTotal), disposed: 18 },
  ];

  const maxY = Math.max(420, ...months.map((m) => m.donated));
  const width = 520;
  const height = 180;
  const padX = 24;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const toX = (i: number) => padX + (i / (months.length - 1)) * innerW;
  const toY = (val: number) => padY + innerH - (val / maxY) * innerH;

  const donatedPoints = months.map((m, i) => `${toX(i)},${toY(m.donated)}`).join(' ');
  const disposedPoints = months.map((m, i) => `${toX(i)},${toY(m.disposed)}`).join(' ');
  const donatedArea = `${padX},${padY + innerH} ${donatedPoints} ${toX(
    months.length - 1
  )},${padY + innerH}`;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 sm:h-52 overflow-visible"
        role="img"
        aria-label="6-month trend of medicine units donated versus disposed"
      >
        <defs>
          <linearGradient id="lifedoseAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B72C7" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#8B72C7" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padY + innerH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#DCD1F5"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
          );
        })}
        <polygon points={donatedArea} fill="url(#lifedoseAreaGrad)" />
        <polyline
          fill="none"
          stroke="#59418C"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={donatedPoints}
        />
        <polyline
          fill="none"
          stroke="#B91C1C"
          strokeWidth="2"
          strokeDasharray="5 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={disposedPoints}
        />
        {months.map((m, i) => (
          <g key={m.label}>
            <circle
              cx={toX(i)}
              cy={toY(m.donated)}
              r="4.5"
              fill="#FFFFFF"
              stroke="#59418C"
              strokeWidth="2.5"
            />
            <circle
              cx={toX(i)}
              cy={toY(m.disposed)}
              r="3.2"
              fill="#FFFFFF"
              stroke="#B91C1C"
              strokeWidth="2"
            />
            <text
              x={toX(i)}
              y={height - 1}
              textAnchor="middle"
              fontSize="11"
              fill="#5B536E"
              fontFamily="DM Sans, sans-serif"
            >
              {m.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DCD1F5]/70 text-xs text-[#5B536E]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#28223A]">
            <span className="w-3 h-0.5 bg-[#59418C] inline-block" />
            Units Donated
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#28223A]">
            <span className="w-3 h-0.5 bg-[#B91C1C] inline-block" />
            Units Disposed
          </span>
        </div>
        <span className="font-mono tabular-nums text-[#59418C] font-semibold">
          94.2% diversion rate
        </span>
      </div>
    </div>
  );
};
