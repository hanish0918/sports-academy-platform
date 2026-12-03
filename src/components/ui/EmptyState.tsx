"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { PillButton } from '@/components/ui/PillButton';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center gap-3", className)}>
      <div className="size-12 rounded-2xl bg-white/10 flex items-center justify-center text-white/60 mb-1">
        {icon || (
          <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-white/60 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <PillButton variant="primary" size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </PillButton>
      )}
    </div>
  );
}

