"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';
import { Badge, type BadgeProps } from '@/components/ui/Badge';

export interface StatTileData {
  id: string;
  label: string;
  value: string;
  caption: string;
  icon: IconName;
  badge?: string | null;
  badgeVariant?: BadgeProps['variant'] | null;
}

export interface StatTileProps extends React.HTMLAttributes<HTMLDivElement> {
  data: StatTileData;
  hover?: boolean;
}

export function StatTile({
  data,
  hover = true,
  className,
  ...props
}: StatTileProps) {
  const { id, label, value, caption, icon, badge, badgeVariant } = data;
  const IconComponent = getIcon(icon);

  return (
    <div
      data-testid={`stat-tile-${id}`}
      data-tile-id={id}
      className={cn(
        'stat-tile glass rounded-[20px] min-h-[128px] p-5 flex flex-col justify-between transition-all duration-200',
        hover && 'hover:stat-tile-hover hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      {/* Top: 36px icon chip + badge */}
      <div className="flex items-start justify-between">
        <span className="grid size-9 place-items-center rounded-xl bg-white/50 text-[--text-strong] shadow-sm">
          {IconComponent && <IconComponent className="size-[18px]" aria-hidden="true" />}
        </span>
        {badge && (
          <Badge
            variant={badgeVariant || 'neutral'}
            size="sm"
            className="stat-tile-badge text-xs"
          >
            {badge}
          </Badge>
        )}
      </div>

      {/* Middle & Bottom: Inter text-3xl font-bold tabular-nums, label, caption */}
      <div className="mt-3" data-testid={`tile-${id}`}>
        <div className="text-3xl font-bold leading-tight tabular-nums text-[--text-strong] stat-tile-value">
          {value}
        </div>
        <div className="mt-1 text-sm font-medium text-[--text-strong] stat-tile-label truncate">
          {label}
        </div>
        <div className="text-xs text-[--text-muted] mt-0.5 stat-tile-caption font-normal truncate">
          {caption}
        </div>
      </div>
    </div>
  );
}

export function StatTileGrid({
  tiles,
  className,
  ...props
}: {
  tiles: StatTileData[];
  className?: string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>) {
  return (
    <div
      data-testid="stat-tile-grid"
      className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4', className)}
      {...props}
    >
      {tiles.map((tile) => (
        <StatTile key={tile.id} data={tile} />
      ))}
    </div>
  );
}
