"use client";

import React from 'react';
import { cn, formatCurrency } from '@/lib/utils';
import { formatCompactINR, formatINR } from '@/lib/money';
import type { DonutSegment } from '@/lib/types';

export interface DonutChartProps extends React.HTMLAttributes<HTMLDivElement> {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerContent?: React.ReactNode;
  animate?: boolean;
  className?: string;
  'aria-label'?: string;
  'data-testid'?: string;
  legend?: boolean;
}

export function DonutChart({
  segments,
  size = 176, // size-44 = 176px
  centerContent,
  animate = true,
  className,
  'aria-label': ariaLabel = 'Collection by sport',
  'data-testid': dataTestId,
  legend = true,
  ...props
}: DonutChartProps) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  const radius = 70;
  const strokeWidth = 22;
  const center = 88; // viewBox is 176x176

  // Gap between segments: 2px gap in arc angle
  const gapAngle = segments.length > 1 ? (2 / radius) : 0; // in radians

  let currentAngle = -Math.PI / 2; // Start at 12 o'clock (-90 degrees)

  const segmentArcs = segments.map((seg) => {
    const fraction = total > 0 ? seg.value / total : 0;
    const sweepAngle = fraction * 2 * Math.PI;

    const startAngle = currentAngle + (gapAngle / 2);
    const endAngle = currentAngle + sweepAngle - (gapAngle / 2);
    currentAngle += sweepAngle;

    // Outer arc start and end
    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);

    const largeArc = (endAngle - startAngle) > Math.PI ? 1 : 0;

    // Full 360 circle handling for single segment
    const path = segments.length === 1 && fraction >= 0.99
      ? `M ${center} ${center - radius} A ${radius} ${radius} 0 1 1 ${center} ${center + radius} A ${radius} ${radius} 0 1 1 ${center} ${center - radius}`
      : `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;

    return {
      ...seg,
      path,
      percentage: fraction,
    };
  });

  return (
    <div
      data-testid={dataTestId}
      className={cn('w-full flex flex-col items-center', className)}
      role="img"
      aria-label={ariaLabel}
      {...props}
    >
      {/* Centered Donut Ring: mx-auto size-44 (176px) */}
      <div className="relative mx-auto size-44" style={{ width: 176, height: 176 }}>
        <svg
          width="176"
          height="176"
          viewBox="0 0 176 176"
          className="size-full overflow-visible"
          aria-hidden="true"
        >
          {/* Base faint ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth={strokeWidth}
          />

          {/* Donut segment arc paths with 2px gaps */}
          {segmentArcs.map((seg) => (
            <path
              key={seg.label}
              d={seg.path}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
              className="transition-all duration-300 hover:opacity-90 cursor-pointer"
            />
          ))}
        </svg>

        {/* Center hole: 24px/700 compact total + 12px "Total" caption */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerContent || (
            <div>
              <div className="text-2xl font-bold tabular-nums text-[--text-strong] leading-none">
                {formatCompactINR(total)}
              </div>
              <div className="text-xs text-[--text-muted] font-medium mt-1">
                Total<span className="sr-only"> Collection</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Legend: 1 column unless card >= 420px; names shrink-0, values right-aligned (Phase 1 Fix 6) */}
      {legend && (
        <ul
          className="mt-4 grid grid-cols-1 @[420px]:grid-cols-2 gap-x-6 gap-y-2 w-full max-w-sm px-1"
          role="list"
          aria-label="Chart legend"
        >
          {segments.map((s) => (
            <li
              key={s.label}
              className="flex items-center gap-2 text-xs"
              role="listitem"
            >
              <i
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: s.color }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                {s.label}
              </span>
              <span className="text-xs font-semibold tabular-nums text-slate-900 whitespace-nowrap text-right ml-auto">
                {formatCompactINR(s.value)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Visually hidden data table for accessibility */}
      <table className="sr-only" aria-hidden="false">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Value</th>
            <th scope="col">Percentage</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((seg) => (
            <tr key={seg.label}>
              <td>{seg.label}</td>
              <td>{formatCurrency(seg.value, 'en-IN')}</td>
              <td>{total > 0 ? Math.round((seg.value / total) * 100) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
