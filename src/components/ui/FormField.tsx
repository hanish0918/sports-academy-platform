"use client";

import React, { useId } from 'react';
import { cn } from '@/lib/utils';

export interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** 'dark' (default) is for dialogs/drawers; 'light' is for inputs sitting on frosted-glass cards. */
  tone?: 'light' | 'dark';
  children: React.ReactNode | ((props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => React.ReactNode);
}

export function FormField({
  label,
  hint,
  error,
  required,
  className,
  tone = 'dark',
  children
}: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const describedBy = error ? errorId : (hint ? hintId : undefined);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className={cn("text-xs font-semibold flex items-center gap-1", tone === 'light' ? "text-[--text-strong]" : "text-white/90")}>
        {label}
        {required && <span className={tone === 'light' ? "text-red-700" : "text-red-400"} aria-hidden="true">*</span>}
      </label>

      {typeof children === 'function' ? (
        children({
          id,
          'aria-describedby': describedBy,
          'aria-invalid': Boolean(error)
        })
      ) : (
        children
      )}

      {hint && !error && (
        <p id={hintId} className={cn("text-[11px]", tone === 'light' ? "text-[#3F5566]" : "text-white/60")}>
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className={cn("text-[11px] font-medium", tone === 'light' ? "text-red-700" : "text-red-300")}>
          {error}
        </p>
      )}
    </div>
  );
}
