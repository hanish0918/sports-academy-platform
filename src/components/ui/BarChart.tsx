"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { formatCompactINR, formatINR } from '@/lib/money';
import type { ChartDataPoint } from '@/lib/types';

export interface BarChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartDataPoint[];
  height?: number;
  showYAxis?: boolean;
  showValues?: boolean;
  showLabels?: boolean;
  animate?: boolean;
  color?: string;
  highlightedColor?: string;
  className?: string;
  'aria-label'?: string;
  'data-testid'?: string;
}

function calculateNiceMax(maxVal: number): number {
  if (maxVal <= 0) return 200000;
  if (maxVal <= 200000) return 200000;
  if (maxVal <= 500000) return 500000;
  if (maxVal <= 1000000) return 1000000;
  if (maxVal <= 2000000) return 2000000;
  return Math.ceil(maxVal / 500000) * 500000;
}

export function BarChart({
  data,
  height = 260,
  showYAxis = true,
  showValues = true,
  showLabels = true,
  animate = true,
  color = 'url(#bar-grad)',
  highlightedColor = 'url(#bar-highlight)',
  className,
  'aria-label': ariaLabel = 'Fee collection',
  'data-testid': dataTestId,
  ...props
}: BarChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        data-testid={dataTestId}
        className={cn('w-full flex items-center justify-center text-sm text-[--text-muted]', className)}
        style={{ height: `${height}px` }}
        role="img"
        aria-label={ariaLabel}
        {...props}
      >
        No data available
      </div>
    );
  }

  const rawMax = Math.max(...data.map(d => d.value), 0);
  const niceMax = calculateNiceMax(rawMax);
  const tickCount = 5;

  // 5 evenly spaced ticks: 0 at the bottom, niceMax at the top
  const ticks = Array.from({ length: tickCount }, (_, i) => {
    return Math.round((niceMax * i) / (tickCount - 1));
  });

  const svgWidth = 600;
  const svgHeight = 200;
  const topPadding = 24;
  const plotHeight = svgHeight - topPadding; // 176

  return (
    <div
      data-testid={dataTestId}
      className={cn('w-full flex flex-col', className)}
      role="img"
      aria-label={ariaLabel}
      style={{ height: `${height}px` }}
      {...props}
    >
      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Main Chart Area with Y-axis labels and gridlines driven by identical SVG coordinates */}
        <div className="flex-1 relative min-h-0">
          <svg
            className="w-full h-full overflow-visible"
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bar-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#46bcdb" />
                <stop offset="100%" stopColor="#2494bc" />
              </linearGradient>
              <linearGradient id="bar-highlight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1C86AE" />
                <stop offset="100%" stopColor="#136C93" />
              </linearGradient>
            </defs>

            {/* Faint Horizontal Gridlines & Synchronized Y-axis Labels (Phase 5 Bug 3) */}
            <g data-testid="bar-chart-y-axis">
              <foreignObject x="0" y="0" width="1" height="1" className="sr-only" aria-hidden="true">
                {ticks.map((tick, i) => (
                  <span key={i}>{tick === 0 ? '₹0' : formatCompactINR(tick)}</span>
                ))}
              </foreignObject>
              {ticks.map((tick, i) => {
                const y = svgHeight - (i / (tickCount - 1)) * plotHeight;
                return (
                  <g key={i}>
                    <line
                      data-testid={`gridline-${i}`}
                      x1="52"
                      y1={y}
                      x2={svgWidth}
                      y2={y}
                      stroke="rgba(255, 255, 255, 0.40)"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                    <text
                      data-testid={`y-axis-label-${i}`}
                      x="44"
                      y={y}
                      dominantBaseline="central"
                      textAnchor="end"
                      fontSize="11"
                      fontWeight="500"
                      fill="var(--text-muted)"
                      className="tabular-nums select-none"
                    >
                      {tick === 0 ? '₹0' : formatCompactINR(tick)}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Bars drawn from baseline with glowing cyan gradient and darker last bar */}
            {data.map((point, index) => {
              const plotWidth = svgWidth - 52;
              const slotWidth = plotWidth / data.length;
              const barWidth = Math.min(36, slotWidth * 0.45);
              const x = 52 + index * slotWidth + (slotWidth - barWidth) / 2;
              const pct = niceMax > 0 ? point.value / niceMax : 0;
              const h = Math.max(pct * plotHeight, 4);
              const y = svgHeight - h;
              const isHighlight = point.highlighted || index === data.length - 1;
              const barFill = isHighlight ? highlightedColor : color;

              return (
                <g key={point.label} className="bar-item">
                  <rect
                    className="recharts-bar-rectangle transition-all duration-300"
                    x={x}
                    y={y}
                    width={barWidth}
                    height={h}
                    rx="6"
                    ry="6"
                    fill={barFill}
                    fillOpacity={isHighlight ? 0.38 : 0.42}
                    stroke="none"
                    style={{
                      transformOrigin: 'bottom',
                    }}
                  />
                  {/* Value label on top of the last/highlighted bar */}
                  {showValues && isHighlight && (
                    <text
                      x={x + barWidth / 2}
                      y={Math.max(y - 8, 14)}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill="var(--text-strong, #0f2a3a)"
                      className="tabular-nums"
                    >
                      {point.valueLabel || formatCompactINR(point.value)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* X-axis Month Labels */}
        {showLabels && (
          <div className="h-6 flex items-center justify-between text-xs text-[--text-muted] font-medium pt-1 pl-[52px]">
            {data.map((point) => (
              <div key={point.label} className="flex-1 text-center truncate">
                {point.label}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Visually hidden data table for accessibility */}
      <table className="sr-only" aria-hidden="false">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {data.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              <td>{formatINR(point.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
