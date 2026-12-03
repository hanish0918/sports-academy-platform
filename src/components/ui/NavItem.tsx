"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';
import { CountBadge } from '@/components/ui/Badge';

export interface NavItemData {
  id: string;
  label: string;
  icon: IconName | string;
  badge?: string | number | null;
  href: string;
  badgeVariant?: 'default' | 'success' | 'error' | 'warning';
}

export interface NavItemProps extends React.HTMLAttributes<HTMLAnchorElement> {
  data: NavItemData;
  isActive?: boolean;
  compact?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function NavItem({
  data,
  isActive = false,
  compact = false,
  className,
  onClick,
  ...props
}: NavItemProps) {
  const { id, label, icon, badge, badgeVariant } = data;
  const IconComponent = getIcon(icon as IconName);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
  };

  return (
    <a
      data-testid={`nav-item-${id}`}
      href={data.href}
      onClick={handleClick}
      className={cn(
        'nav-item',
        isActive && 'active',
        compact && 'px-3 py-8',
        className
      )}
      aria-current={isActive ? 'page' : undefined}
      {...props}
    >
      <span className="nav-item-icon" aria-hidden="true">
        {IconComponent && <IconComponent className="h-5 w-5" />}
      </span>
      {!compact && <span className="flex-1 truncate">{label}</span>}
      {compact && <span className="sr-only">{label}</span>}
      {badge !== null && badge !== undefined && !compact && (
        <CountBadge
          count={typeof badge === 'number' ? badge : parseInt(String(badge), 10) || 1}
          variant={badgeVariant || 'default'}
          className="nav-item-badge"
        />
      )}
    </a>
  );
}

export interface NavSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  items: NavItemData[];
  activeId?: string;
  compact?: boolean;
  onItemClick?: (id: string) => void;
}

export function NavSection({
  label,
  items,
  activeId,
  compact = false,
  onItemClick,
  className,
  ...props
}: NavSectionProps) {
  return (
    <div className={cn('sidebar-section', className)} {...props}>
      {!compact && (
        <p className="sidebar-section-label">{label}</p>
      )}
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <NavItem
            key={item.id}
            data={item}
            isActive={activeId === item.id}
            compact={compact}
            onClick={(e) => {
              e.preventDefault();
              onItemClick?.(item.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}