"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'error' | 'warning' | 'neutral' | 'info';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export function Badge({
  children,
  className,
  variant = 'neutral',
  size = 'md',
  dot = false,
  ...props
}: BadgeProps) {
  const baseClasses = 'badge inline-flex items-center gap-1.5 font-medium';

  const variantClasses = {
    success: 'badge-success',
    error: 'badge-error',
    warning: 'badge-warning',
    neutral: 'badge-neutral',
    info: 'bg-primary-50 text-primary-700 border-primary-200 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-800',
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  const dotColors = {
    success: 'bg-accent-green-500',
    error: 'bg-accent-red-500',
    warning: 'bg-amber-500',
    neutral: 'bg-text-muted',
    info: 'bg-primary-500',
  };

  return (
    <span
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            dotColors[variant]
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export interface CountBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  count: number;
  label?: string;
  max?: number;
  variant?: 'default' | 'success' | 'error' | 'warning';
}

export function CountBadge({
  count,
  label,
  max = 99,
  variant = 'default',
  className,
  ...props
}: CountBadgeProps) {
  const displayCount = count > max ? `${max}+` : count.toString();
  const ariaLabel = label ? `${count} ${label}` : `${count} items`;

  const variantClasses = {
    default: 'bg-glass-fill border-glass-border text-text-secondary',
    success: 'bg-accent-green-50 text-accent-green-600 border-accent-green-200',
    error: 'bg-accent-red-50 text-accent-red-600 border-accent-red-200',
    warning: 'bg-amber-50 text-amber-600 border-amber-200',
  };

  return (
    <span
      role="status"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      <span className="tabular-nums">{displayCount}</span>
      {label && <span className="hidden sm:inline">{label}</span>}
    </span>
  );
}