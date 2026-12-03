"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface LineDataPoint {
  label: string;
  value: number;
}

export interface LineChartProps {
  data: LineDataPoint[];
  height?: number;
  color?: string;
  className?: string;
  'aria-label'?: string;
}

export function LineChart({
  data,
  height = 200,
  color = '#22B8DD',
  className,
  'aria-label': ariaLabel = 'Line chart',
}: LineChartProps) {
  const maxVal = Math.max(...data.map(d => d.value), 10);
  const minVal = 0;
  const paddingX = 40;
  const paddingY = 24;
  const svgWidth = 600;
  const svgHeight = height;

  const points = data.map((d, i) => {
    const x = paddingX + (i / Math.max(data.length - 1, 1)) * (svgWidth - paddingX * 2);
    const y = svgHeight - paddingY - (d.value / maxVal) * (svgHeight - paddingY * 2);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      <div role="img" aria-label={ariaLabel} className="w-full">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          {[0, 0.5, 1].map((pct, i) => {
            const y = svgHeight - paddingY - pct * (svgHeight - paddingY * 2);
            return (
              <line
                key={i}
                x1={paddingX}
                y1={y}
                x2={svgWidth - paddingX}
                y2={y}
                stroke="rgba(255, 255, 255, 0.15)"
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Stroke Path */}
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke={color} strokeWidth="2" />
              <text
                x={p.x}
                y={svgHeight - 6}
                textAnchor="middle"
                fontSize="10"
                fill="rgba(255,255,255,0.6)"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Accessible Table */}
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {data.map(d => (
            <tr key={d.label}>
              <td>{d.label}</td>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

