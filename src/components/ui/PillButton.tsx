"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from 'react';
import type { LucideProps } from 'lucide-react';

type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>;

export interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  fullWidth?: boolean;
}

export function PillButton({
  children,
  className,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  fullWidth = false,
  disabled,
  ...props
}: PillButtonProps) {
  const baseClasses = 'pill-btn inline-flex items-center justify-center gap-2 font-semibold transition-all duration-250 ease-spring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

  const variantClasses = {
    primary: 'pill-btn-primary text-white',
    secondary: 'pill-btn-secondary text-text-primary',
    ghost: 'bg-transparent text-text-primary hover:bg-glass-fill border-transparent',
    danger: 'bg-accent-red-500 text-white hover:bg-accent-red-600',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs min-h-[32px]',
    md: 'px-4 py-2 text-sm min-h-[40px]',
    lg: 'px-6 py-3 text-base min-h-[48px]',
    icon: 'pill-btn-icon p-2 min-h-[40px] min-w-[40px]',
  };

  const widthClass = fullWidth ? 'w-full' : '';
  const disabledClass = (disabled || loading) ? 'opacity-50 cursor-not-allowed' : '';
  const loadingClass = loading ? 'relative pr-8' : '';

  const IconComponent = icon ? getIcon(icon) : null;
  const renderIcon = (IconComp: LucideIcon | null) => {
    if (!IconComp) return null;
    return <IconComp className="h-4 w-4 flex-shrink-0" aria-hidden="true" />;
  };

  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        widthClass,
        disabledClass,
        loadingClass,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="absolute right-3 animate-spin h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          role="status"
          aria-label="Loading"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}

      {icon && iconPosition === 'left' && !loading && renderIcon(IconComponent)}

      <span className={loading ? 'opacity-0' : ''}>{children}</span>

      {icon && iconPosition === 'right' && !loading && renderIcon(IconComponent)}
    </button>
  );
}

export interface IconButtonProps extends Omit<PillButtonProps, 'iconPosition'> {
  'aria-label': string;
  icon: IconName;
}

export function IconButton({
  'aria-label': ariaLabel,
  icon,
  className,
  variant = 'secondary',
  size = 'icon',
  loading = false,
  disabled,
  children,
  ...props
}: IconButtonProps) {
  return (
    <PillButton
      variant={variant}
      size={size}
      icon={icon}
      loading={loading}
      disabled={disabled}
      className={className}
      aria-label={ariaLabel}
      {...props}
    >
      {children}
      <span className="sr-only">{ariaLabel}</span>
    </PillButton>
  );
}