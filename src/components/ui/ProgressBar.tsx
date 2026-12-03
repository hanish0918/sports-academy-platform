"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

export function ProgressBar({
  value,
  max = 100,
  showLabel = false,
  label,
  variant = 'default',
  size = 'md',
  animate = true,
  className,
  ...props
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const variantColors = {
    default: 'bg-accent-cyan',
    success: 'bg-accent-green-500',
    warning: 'bg-amber-500',
    error: 'bg-accent-red-500',
  };

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className={cn('w-full', className)} {...props}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-body-sm font-medium text-text-secondary">
            {label || `${Math.round(percentage)}%`}
          </span>
          {showLabel && (
            <span className="text-body-sm text-text-muted tabular-nums">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'progress-bar overflow-hidden rounded-full bg-glass-border',
          sizeClasses[size]
        )}
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div
          className={cn(
            'progress-bar-fill h-full rounded-full transition-all duration-1000 ease-spring',
            variantColors[variant]
          )}
          style={{ width: animate ? `${percentage}%` : '0%' }}
        />
      </div>
    </div>
  );
}

export interface CircularProgressProps extends React.SVGAttributes<SVGSVGElement> {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'default' | 'success' | 'warning' | 'error';
  showValue?: boolean;
  label?: string;
  animate?: boolean;
  className?: string;
}

export function CircularProgress({
  value,
  max = 100,
  size = 64,
  strokeWidth = 6,
  variant = 'default',
  showValue = true,
  label,
  animate = true,
  className,
  ...props
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const variantColors = {
    default: 'text-accent-cyan',
    success: 'text-accent-green-500',
    warning: 'text-amber-500',
    error: 'text-accent-red-500',
  };

  return (
    <div className={cn('relative inline-flex flex-col items-center', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={cn('transform -rotate-90', variantColors[variant])}
        role="img"
        aria-label={`${label || 'Progress'}: ${Math.round(percentage)}%`}
        {...props}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />

        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animate ? offset : circumference}
          className={cn(
            'transition-all duration-1000 ease-spring',
            animate && 'animate-progress'
          )}
          style={{
            strokeDashoffset: animate ? offset : circumference,
            transitionDelay: '100ms',
          }}
        />
      </svg>

      {showValue && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-heading-md font-bold tabular-nums text-text-primary">
            {Math.round(percentage)}%
          </span>
        </div>
      )}

      {label && (
        <p className="text-body-sm text-text-secondary mt-2 text-center">
          {label}
        </p>
      )}

      <style jsx>{`
        @keyframes progress {
          from {
            stroke-dashoffset: ${circumference};
          }
          to {
            stroke-dashoffset: ${offset};
          }
        }
        .animate-progress {
          animation: progress 1s ease-spring forwards;
        }
      `}</style>
    </div>
  );
}