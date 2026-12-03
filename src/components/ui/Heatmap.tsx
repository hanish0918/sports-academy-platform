"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface HeatmapDay {
  date: string;
  rate: number; // 0 to 100
  label?: string;
}

export interface HeatmapProps {
  days?: HeatmapDay[];
  'aria-label'?: string;
  className?: string;
}

export function Heatmap({
  days: userDays,
  'aria-label': ariaLabel = 'Attendance Heatmap',
  className
}: HeatmapProps) {
  const defaultDays: HeatmapDay[] = Array.from({ length: 30 }, (_, i) => ({
    date: `2026-11-${String(i + 1).padStart(2, '0')}`,
    rate: i % 7 === 0 || i % 7 === 6 ? 0 : 80 + ((i * 7) % 18)
  }));

  const days = userDays || defaultDays;
  // 30 days grid (6 cols x 5 rows or 7 cols x 4 rows)
  const getColor = (rate: number) => {
    if (rate >= 90) return '#10B981'; // Green
    if (rate >= 75) return '#22B8DD'; // Cyan
    if (rate >= 50) return '#F59E0B'; // Amber
    if (rate > 0) return '#EF4444'; // Red
    return 'rgba(255, 255, 255, 0.15)'; // None
  };

  return (
    <div className={cn("w-full flex flex-col gap-3", className)}>
      <div role="img" aria-label={ariaLabel} className="w-full">
        <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
          {days.map((day, idx) => (
            <div
              key={idx}
              title={`${day.date}: ${day.rate}% attendance`}
              className="aspect-square rounded-lg flex flex-col items-center justify-center p-1 text-[10px] font-semibold text-white/90 transition-transform hover:scale-110 cursor-pointer"
              style={{ backgroundColor: getColor(day.rate) }}
            >
              <span>{day.date.split('-')[2] || idx + 1}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-white/60 pt-2 border-t border-white/10">
        <span>30-Day Activity</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="size-2 rounded bg-red-500/80" />
          <span className="size-2 rounded bg-amber-500/80" />
          <span className="size-2 rounded bg-[#22B8DD]" />
          <span className="size-2 rounded bg-emerald-500" />
          <span>More</span>
        </div>
      </div>

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Attendance Rate</th>
          </tr>
        </thead>
        <tbody>
          {days.map(d => (
            <tr key={d.date}>
              <td>{d.date}</td>
              <td>{d.rate}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
