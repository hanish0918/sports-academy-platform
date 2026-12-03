"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

export function GlassCard({
  children,
  className,
  variant = 'default',
  padding = 'md',
  hover = false,
  ...props
}: GlassCardProps) {
  const baseClasses = 'glass-card';

  const variantClasses = {
    default: '',
    elevated: 'glass-card-elevated',
    interactive: 'cursor-pointer transition-all duration-300',
  };

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const hoverClasses = hover
    ? 'hover:glass-card-hover hover:border-glass-border-hover hover:shadow-glass-lg'
    : '';

  return (
    <div
      className={cn(
        baseClasses,
        variantClasses[variant],
        paddingClasses[padding],
        hoverClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface GlassCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  action?: React.ReactNode;
}

export function GlassCardHeader({
  children,
  action,
  className,
  ...props
}: GlassCardHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 pb-4',
        className
      )}
      {...props}
    >
      <div className="flex-1">{children}</div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

export interface GlassCardTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  subtitle?: React.ReactNode;
}

export function GlassCardTitle({
  children,
  subtitle,
  className,
  ...props
}: GlassCardTitleProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)} {...props}>
      <h3 className="text-base font-semibold text-[--text-strong]">
        {children}
      </h3>
      {subtitle && (
        <p className="text-sm text-[--text-muted]">{subtitle}</p>
      )}
    </div>
  );
}

export function GlassCardContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('pt-4', className)} {...props}>
      {children}
    </div>
  );
}

export function GlassCardFooter({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 pt-4 border-t border-glass-border',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}