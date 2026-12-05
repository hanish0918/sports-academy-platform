"use client";

// Small shared primitives for the admin pages. Everything here reuses the existing glass/pill/badge
// styling; it only adds tone-aware form controls (light on frosted cards, dark inside dialogs).

import React from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/GlassCard';
import { PillButton } from '@/components/ui/PillButton';
import { Dialog } from '@/components/ui/Dialog';
import type { AttendanceStatus } from '@/lib/types';

export type Tone = 'light' | 'dark';

const base = 'w-full h-10 px-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#22B8DD] disabled:opacity-60 disabled:cursor-not-allowed';
const toneCls: Record<Tone, string> = {
  light: 'bg-white/70 border border-white/80 text-[--text-strong] placeholder:text-[#4A6070] [&>option]:text-[#0f2a3a]',
  dark: 'bg-black/30 border border-white/20 text-white placeholder:text-white/50 [&>option]:bg-[#0f2a3a] [&>option]:text-white',
};

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { tone?: Tone }>(
  ({ tone = 'light', className, ...p }, ref) => <input ref={ref} className={cn(base, toneCls[tone], className)} {...p} />
);
Input.displayName = 'Input';

export function Select({ tone = 'light', className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement> & { tone?: Tone }) {
  return <select className={cn(base, toneCls[tone], className)} {...p}>{children}</select>;
}

export function Textarea({ tone = 'light', className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { tone?: Tone }) {
  return <textarea className={cn(base, 'h-auto py-2 min-h-[84px]', toneCls[tone], className)} {...p} />;
}

/** Titled frosted card. */
export function Panel({ title, subtitle, action, children, className }: {
  title?: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <GlassCard className={cn('p-5 rounded-3xl flex flex-col gap-4', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h3 className="text-base font-semibold text-[--text-strong] leading-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-[#2E4556] mt-0.5 font-medium">{subtitle}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      {children}
    </GlassCard>
  );
}

/** Scrollable table with the app's header/row styling. */
export function Table({ head, children, empty }: { head: React.ReactNode[]; children: React.ReactNode; empty?: string }) {
  const rows = React.Children.toArray(children);
  return (
    <div className="overflow-x-auto -mx-1 px-1">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#0f2a3a]/15 text-[#2E4556] font-semibold uppercase tracking-wider text-[11px]">
            {head.map((h, i) => <th key={i} scope="col" className="py-3 px-3 whitespace-nowrap">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#0f2a3a]/10 text-[--text-strong]">
          {rows.length ? rows : (
            <tr><td colSpan={head.length} className="text-center py-8 text-[#3F5566]">{empty ?? 'No records found.'}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
export const Tr = ({ className, ...p }: React.HTMLAttributes<HTMLTableRowElement>) => <tr className={cn('hover:bg-white/40 transition-colors', className)} {...p} />;
export const Td = ({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) => <td className={cn('py-3 px-3 align-middle', className)} {...p} />;

/** Label + control for filter bars. */
export function Filter({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('flex flex-col gap-1 text-[11px] font-semibold text-[#2E4556] min-w-[130px]', className)}>
      {label}
      {children}
    </label>
  );
}

export function ErrorNote({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="text-xs font-medium rounded-xl px-3 py-2 bg-red-100 text-red-800 border border-red-200">{children}</p>;
}
/** Error note for dark dialogs. */
export function DarkError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="text-xs font-medium rounded-xl px-3 py-2 bg-red-950/60 text-red-200 border border-red-500/40">{children}</p>;
}

export const Chip = ({ active, className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) => (
  <button
    type="button"
    aria-pressed={active}
    className={cn(
      'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
      active ? 'bg-[#111827] text-white border-[#111827]' : 'bg-white/60 text-[--text-strong] border-white/80 hover:bg-white/80',
      className
    )}
    {...p}
  />
);

/** Round attendance mark button (P/A/L/I). */
export const MARK_STYLE: Record<string, string> = {
  P: 'bg-emerald-600 text-white border-emerald-700',
  A: 'bg-red-600 text-white border-red-700',
  L: 'bg-amber-500 text-[#2b1b00] border-amber-600',
  I: 'bg-sky-600 text-white border-sky-700',
};

export function statusBadge(v: string) {
  const map: Record<string, 'success' | 'warning' | 'error' | 'neutral' | 'info'> = {
    Paid: 'success', paid: 'success', Pending: 'warning', pending: 'warning', Overdue: 'error', overdue: 'error',
    Active: 'success', active: 'success', Inactive: 'neutral', inactive: 'neutral', Injured: 'error', injured: 'error',
    'In Stock': 'success', 'Low Stock': 'warning', 'Out of Stock': 'error',
    Received: 'success', 'Not required': 'neutral',
    Present: 'success', 'On Leave': 'error', 'Half-Day': 'warning',
    approved: 'success', rejected: 'error', cancelled: 'neutral',
  };
  return <Badge variant={map[v] ?? 'neutral'} size="sm">{v[0].toUpperCase() + v.slice(1)}</Badge>;
}

export const attendanceLabel = (s: AttendanceStatus) => s[0].toUpperCase() + s.slice(1);

/** Dialog footer with Cancel + submit. */
export function DialogActions({ onCancel, submitLabel, disabled }: { onCancel: () => void; submitLabel: string; disabled?: boolean }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <PillButton type="button" variant="secondary" size="sm" onClick={onCancel}>Cancel</PillButton>
      <PillButton type="submit" variant="primary" size="sm" disabled={disabled}>{submitLabel}</PillButton>
    </div>
  );
}

/** Confirmation dialog used for destructive actions. */
export function Confirm({ open, title, body, confirmLabel, onConfirm, onClose }: {
  open: boolean; title: string; body: string; confirmLabel: string; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Dialog isOpen={open} onClose={onClose} title={title} width="max-w-sm">
      <p className="text-sm text-white/85 mb-4">{body}</p>
      <div className="flex justify-end gap-2">
        <PillButton variant="secondary" size="sm" onClick={onClose}>Cancel</PillButton>
        <PillButton variant="danger" size="sm" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</PillButton>
      </div>
    </Dialog>
  );
}

/** Parse a numeric input value; empty string becomes 0. */
export const num = (v: string) => (v === '' ? 0 : Number(v));

/** Locale-aware client navigation: go('/admin/fees'). */
export function useGo(locale: 'en' | 'hi') {
  const router = useRouter();
  return React.useCallback((path: string) => router.push(`/${locale}${path}`), [router, locale]);
}
