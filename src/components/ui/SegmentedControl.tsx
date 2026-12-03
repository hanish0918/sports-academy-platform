"use client";

import React, { useState, useId } from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedControlOption {
  value: string;
  label: string;
  disabled?: boolean;
  months?: number;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
  name?: string;
  ariaLabel?: string;
  className?: string;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  name,
  ariaLabel,
  className,
  ...props
}: SegmentedControlProps) {
  const generatedId = useId();
  const controlId = name || generatedId;

  return (
    <div
      role="group"
      aria-label={ariaLabel || 'Select time range'}
      className={cn(
        'segmented-control inline-flex items-center',
        className
      )}
      {...props}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          aria-disabled={option.disabled}
          id={`${controlId}-${option.value}`}
          name={controlId}
          value={option.value}
          onClick={() => !option.disabled && onChange(option.value)}
          disabled={option.disabled}
          className={cn(
            'segmented-control-item relative z-0',
            value === option.value && 'active',
            option.disabled && 'opacity-50 cursor-not-allowed'
          )}
          tabIndex={value === option.value ? 0 : -1}
          onKeyDown={(e) => {
            if (option.disabled) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault();
              const nextIndex = (index + 1) % options.length;
              const nextOption = options[nextIndex];
              if (!nextOption.disabled) {
                onChange(nextOption.value);
                document.getElementById(`${controlId}-${nextOption.value}`)?.focus();
              }
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault();
              const prevIndex = (index - 1 + options.length) % options.length;
              const prevOption = options[prevIndex];
              if (!prevOption.disabled) {
                onChange(prevOption.value);
                document.getElementById(`${controlId}-${prevOption.value}`)?.focus();
              }
            } else if (e.key === 'Home') {
              e.preventDefault();
              const firstOption = options.find(o => !o.disabled);
              if (firstOption) {
                onChange(firstOption.value);
                document.getElementById(`${controlId}-${firstOption.value}`)?.focus();
              }
            } else if (e.key === 'End') {
              e.preventDefault();
              const lastOption = options.slice().reverse().find(o => !o.disabled);
              if (lastOption) {
                onChange(lastOption.value);
                document.getElementById(`${controlId}-${lastOption.value}`)?.focus();
              }
            }
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export interface SegmentedControlWithSelectProps extends Omit<SegmentedControlProps, 'options' | 'value' | 'onChange'> {
  options: (SegmentedControlOption & { selectOptions?: { value: string; label: string }[] })[];
  value: string;
  onChange: (value: string, selectValue?: string) => void;
  selectValue?: string;
  onSelectChange?: (selectValue: string) => void;
}

export function SegmentedControlWithSelect({
  options,
  value,
  onChange,
  selectValue,
  onSelectChange,
  className,
  ...props
}: SegmentedControlWithSelectProps) {
  const activeOption = options.find(o => o.value === value);
  const hasSelect = activeOption?.selectOptions && activeOption.selectOptions.length > 0;

  return (
    <div className={cn('flex items-center gap-2', className)} {...props}>
      <SegmentedControl
        options={options.map(({ selectOptions, ...opt }) => opt)}
        value={value}
        onChange={(newValue) => {
          onChange(newValue);
          // Reset select when segment changes
          if (onSelectChange) {
            const newActiveOption = options.find(o => o.value === newValue);
            if (newActiveOption?.selectOptions?.[0]) {
              onSelectChange(newActiveOption.selectOptions[0].value);
            }
          }
        }}
      />
      {hasSelect && (
        <select
          value={selectValue || activeOption?.selectOptions?.[0]?.value || ''}
          onChange={(e) => onSelectChange?.(e.target.value)}
          className="search-field-input min-w-[160px] py-1.5 px-3 text-sm"
          aria-label="Select period"
        >
          {activeOption?.selectOptions?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}