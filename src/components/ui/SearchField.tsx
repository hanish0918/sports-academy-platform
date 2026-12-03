"use client";

import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';

export interface SearchFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  placeholder?: string;
  hint?: string;
  onSearch?: (value: string) => void;
  debounceMs?: number;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
  defaultValue?: string;
}

export function SearchField({
  placeholder = 'Search...',
  hint = '⌘K',
  onSearch,
  debounceMs = 250,
  autoFocus = false,
  className,
  value: controlledValue,
  onChange: controlledOnChange,
  defaultValue = '',
  ...props
}: SearchFieldProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;
  const onChange = isControlled ? controlledOnChange : setInternalValue;

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange?.(newValue);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      onSearch?.(newValue);
    }, debounceMs);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle ⌘K / Ctrl+K to focus search
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      inputRef.current?.focus();
    }
    // Handle Escape to clear
    if (e.key === 'Escape') {
      e.preventDefault();
      inputRef.current?.blur();
      onChange?.('');
      onSearch?.('');
    }
  };

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isControlled) {
      setInternalValue('');
    }
    onChange?.('');
    onSearch?.('');
    inputRef.current?.focus();
  };

  return (
    <div className={cn('search-field relative', className)}>
      <label htmlFor="search-field" className="sr-only">
        Search
      </label>
      <svg
        className={cn('search-field-icon h-5 w-5', isFocused && 'text-accent-cyan')}
        aria-hidden="true"
      >
        <use href="#search-icon" />
      </svg>
      <input
        ref={inputRef}
        id="search-field"
        data-testid="search"
        type="search"
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl bg-[#184252]/50 pl-9 pr-14 text-sm outline-none border border-white/20 shadow-[inset_0_2px_4px_rgba(15,40,60,0.12)] text-white placeholder:text-white/60 focus-visible:ring-2 focus-visible:ring-[--color-cyan]"
        autoComplete="off"
        spellCheck={false}
        {...props}
      />
      {Boolean(value) && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-10 top-1/2 -translate-y-1/2 rounded p-0.5 text-[--text-muted] hover:text-[--text-primary] focus:outline-none"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-white/60 bg-white/50 px-1.5 py-0.5 text-[11px] text-[--text-muted] pointer-events-none">
        {hint}
      </kbd>
    </div>
  );
}

// Search icon SVG for the sprite
export function SearchIconSprite() {
  return (
    <svg style={{ display: 'none' }} aria-hidden="true">
      <symbol id="search-icon" viewBox="0 0 24 24">
        <path
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </symbol>
    </svg>
  );
}