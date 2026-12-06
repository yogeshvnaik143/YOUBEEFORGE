import React, { useState } from 'react';
import type { ChartSlice } from '../../utils/analytics';

interface DonutChartProps {
  slices: ChartSlice[];
  centerValue: string;
  centerLabel: string;
  formatValue?: (val: number) => string;
  emptyLabel?: string;
}

export const ExecutiveDonutChart: React.FC<DonutChartProps> = ({
  slices,
  centerValue,
  centerLabel,
  formatValue = (v) => String(v),
  emptyLabel = 'No records in current view',
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const activeSlice = slices.find((s) => s.id === hoveredId) ?? null;

  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;

  if (slices.length === 0 || total <= 0) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
        <div className="relative w-[164px] h-[164px] shrink-0 flex items-center justify-center">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-slate-200 dark:text-white/[0.08]"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
            <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
              0
            </span>
            <span className="text-[11px] text-slate-500 dark:text-zinc-500">
              {centerLabel}
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-[168px] h-[168px] shrink-0">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full -rotate-90"
          role="img"
          aria-label={`${centerLabel} distribution chart`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-white/[0.06]"
          />
          {slices.map((slice) => {
            const fraction = slice.value / total;
            const segmentLen = Math.max(2, fraction * circumference - 2);
            const dashOffset = -cumulativeFraction * circumference;
            cumulativeFraction += fraction;
            const isHovered = hoveredId === slice.id;

            return (
              <circle
                key={slice.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${segmentLen} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer transition-all duration-150"
                style={{ opacity: hoveredId && !isHovered ? 0.45 : 1 }}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums leading-tight truncate max-w-[116px]">
            {activeSlice ? formatValue(activeSlice.value) : centerValue}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate max-w-[112px]">
            {activeSlice ? `${activeSlice.percentage}% · ${activeSlice.label}` : centerLabel}
          </span>
        </div>
      </div>

      {/* Crisp Tabular Legend */}
      <div className="flex-1 w-full space-y-2 min-w-0">
        {slices.slice(0, 6).map((slice) => {
          const isHovered = hoveredId === slice.id;
          return (
            <div
              key={slice.id}
              onMouseEnter={() => setHoveredId(slice.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg transition-colors cursor-default ${
                isHovered
                  ? 'bg-slate-100 dark:bg-white/[0.06]'
                  : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-xs font-medium text-slate-700 dark:text-zinc-200 truncate">
                  {slice.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono text-xs tabular-nums">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatValue(slice.value)}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-zinc-500 w-9 text-right">
                  {slice.percentage}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface DualBarLinePoint {
  key: string;
  label: string;
  primary: number;
  secondary: number;
  tertiary?: number;
}

interface ExecutiveBarTrendChartProps {
  points: DualBarLinePoint[];
  primaryLabel: string;
  secondaryLabel: string;
  tertiaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  formatValue?: (val: number) => string;
  emptyLabel?: string;
}

export const ExecutiveBarTrendChart: React.FC<ExecutiveBarTrendChartProps> = ({
  points,
  primaryLabel,
  secondaryLabel,
  tertiaryLabel,
  primaryColor = '#F59E0B',
  secondaryColor = '#10B981',
  tertiaryColor = '#F43F5E',
  formatValue = (v) => String(v),
  emptyLabel = 'No timeline records available for this period',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-xs text-slate-500 dark:text-zinc-400 border border-dashed border-slate-200 dark:border-white/[0.08] rounded-xl">
        {emptyLabel}
      </div>
    );
  }

  const maxVal = Math.max(
    1,
    ...points.flatMap((p) => [p.primary, p.secondary, p.tertiary ?? 0])
  );

  const svgWidth = 560;
  const svgHeight = 196;
  const padLeft = 10;
  const padRight = 10;
  const padTop = 18;
  const padBottom = 30;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const groupW = plotW / points.length;
  const barW = Math.min(22, Math.max(8, groupW * 0.26));

  const yPos = (val: number) => padTop + plotH - (Math.max(0, val) / maxVal) * plotH;

  const lineCoords = tertiaryLabel
    ? points.map((p, idx) => {
        const cx = padLeft + idx * groupW + groupW / 2;
        const cy = yPos(p.tertiary ?? 0);
        return { cx, cy, val: p.tertiary ?? 0 };
      })
    : [];

  const linePath =
    lineCoords.length > 0
      ? lineCoords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.cx.toFixed(1)} ${pt.cy.toFixed(1)}`).join(' ')
      : '';

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="space-y-2">
      {/* Legend + Dynamic Hover Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-400 min-h-[20px]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: primaryColor }} />
            <span>{primaryLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: secondaryColor }} />
            <span>{secondaryLabel}</span>
          </span>
          {tertiaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded-full" style={{ backgroundColor: tertiaryColor }} />
              <span>{tertiaryLabel}</span>
            </span>
          )}
        </div>
        {hoveredPoint && (
          <div className="font-mono text-[11px] text-slate-800 dark:text-zinc-200 tabular-nums">
            <span className="font-semibold text-amber-600 dark:text-amber-400">
              {hoveredPoint.label}
            </span>
            {' · '}
            {primaryLabel}: {formatValue(hoveredPoint.primary)}
            {' · '}
            {secondaryLabel}: {formatValue(hoveredPoint.secondary)}
            {tertiaryLabel && hoveredPoint.tertiary !== undefined
              ? ` · ${tertiaryLabel}: ${formatValue(hoveredPoint.tertiary)}`
              : ''}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-[196px] min-w-[320px]"
          role="img"
          aria-label={`${primaryLabel} and ${secondaryLabel} chart`}
        >
          {/* Horizontal hairlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padLeft}
                x2={svgWidth - padRight}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeDasharray={ratio === 0 ? undefined : '3 4'}
                className="text-slate-200 dark:text-white/[0.08]"
                strokeWidth="1"
              />
            );
          })}

          {/* Bar pairs */}
          {points.map((point, idx) => {
            const cx = padLeft + idx * groupW + groupW / 2;
            const h1 = Math.max(point.primary > 0 ? 3 : 0, (point.primary / maxVal) * plotH);
            const h2 = Math.max(point.secondary > 0 ? 3 : 0, (point.secondary / maxVal) * plotH);
            const isActive = hoveredIdx === idx;

            return (
              <g
                key={point.key}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Hover column highlight */}
                <rect
                  x={padLeft + idx * groupW + 2}
                  y={padTop}
                  width={Math.max(4, groupW - 4)}
                  height={plotH}
                  rx={4}
                  fill="currentColor"
                  className={
                    isActive
                      ? 'text-slate-200/50 dark:text-white/[0.05]'
                      : 'text-transparent'
                  }
                />
                {/* Primary bar */}
                <rect
                  x={cx - barW - 2}
                  y={padTop + plotH - h1}
                  width={barW}
                  height={h1}
                  rx={3}
                  fill={primaryColor}
                  opacity={hoveredIdx !== null && !isActive ? 0.5 : 0.92}
                />
                {/* Secondary bar */}
                <rect
                  x={cx + 2}
                  y={padTop + plotH - h2}
                  width={barW}
                  height={h2}
                  rx={3}
                  fill={secondaryColor}
                  opacity={hoveredIdx !== null && !isActive ? 0.5 : 0.95}
                />
                {/* X-axis label */}
                <text
                  x={cx}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  fill="currentColor"
                  className="text-[10px] font-mono text-slate-500 dark:text-zinc-400"
                >
                  {point.label}
                </text>
              </g>
            );
          })}

          {/* Optional Tertiary Trend Line */}
          {linePath && (
            <>
              <path
                d={linePath}
                fill="none"
                stroke={tertiaryColor}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {lineCoords.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.cx}
                  cy={pt.cy}
                  r={hoveredIdx === idx ? 4.5 : 3}
                  fill={tertiaryColor}
                  stroke="#09090B"
                  strokeWidth="1.5"
                />
              ))}
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
