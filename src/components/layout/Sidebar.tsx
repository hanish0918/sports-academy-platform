"use client";

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';
import { navigationItems, footerNavItems } from '@/data/sample';
import { useAcademy, useToday } from '@/hooks/useAcademy';
import { effStatus, isOpen, stockStatus } from '@/lib/academy';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  compact?: boolean;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = React.useRef<HTMLElement>(null);
  const state = useAcademy();
  const today = useToday();

  const locale = pathname.startsWith('/hi') ? 'hi' : 'en';
  const allItems = [...navigationItems.flatMap(g => g.items), ...footerNavItems];
  const activeId = allItems.find(i => pathname.endsWith(i.href))?.id ?? null;

  // Live counts so the sidebar reflects work happening on other tabs
  const badges: Record<string, number> = {
    fees: state.invoices.filter(i => isOpen(i) && effStatus(i, today) === 'overdue').length,
    attendance: state.leaveRequests.filter(l => l.status === 'pending').length,
    equipment: state.equipment.filter(e => stockStatus(e) !== 'In Stock').length,
  };

  // Academy Batch Capacity: enrolled (non-inactive) students vs total batch seats
  const used = state.students.filter(s => s.status !== 'inactive').length;
  const total = state.batches.reduce((n, b) => n + b.capacity, 0);
  const pct = total ? Math.min(100, Math.round((used / total) * 100)) : 0;

  React.useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const activeEl = el.querySelector('[aria-current="page"]');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') activeEl.scrollIntoView({ block: 'nearest' });
  }, [pathname]);

  const renderLink = (item: (typeof allItems)[number]) => {
    const IconComponent = getIcon(item.icon as IconName);
    const isActive = activeId === item.id;
    const badge = badges[item.id];
    return (
      <a
        key={item.id}
        href={`/${locale}${item.href}`}
        data-testid={`nav-item-${item.id}`}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => onClose?.()}
        className={cn(
          'flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all duration-150',
          isActive
            ? 'bg-gradient-to-r from-[#2fe0f8] to-[#18b5e8] text-[#06222c] shadow-[0_4px_16px_rgba(34,184,221,0.45)] font-semibold'
            : 'text-white/90 hover:text-white hover:bg-white/15'
        )}
      >
        <span className="flex size-4 items-center justify-center flex-shrink-0" aria-hidden="true">
          {IconComponent && <IconComponent className="size-3.5" />}
        </span>
        <span className="truncate flex-1">{item.label}</span>
        {badge > 0 && (
          <span className={cn('ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-semibold tabular-nums', isActive ? 'bg-[#06222c]/20 text-[#06222c]' : 'bg-white/20 text-white')}>
            {badge}
          </span>
        )}
      </a>
    );
  };

  return (
    <div
      className="flex h-full flex-col min-h-0 bg-[#184555]/70 backdrop-blur-[28px] saturate-[150%] border-r border-white/10 text-white p-3.5 overflow-hidden"
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-1 pb-3 mb-2 border-b border-white/10 shrink-0">
        {state.settings.profile.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={state.settings.profile.logo} alt="" className="size-8 rounded-xl object-cover shrink-0 bg-white/20" />
        ) : (
          <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#22B8DD] to-[#1296C4] text-white shadow-sm shrink-0">
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold tracking-tight text-white leading-tight truncate">{state.settings.profile.name}</h1>
          <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">Control centre</p>
        </div>
      </div>

      {/* ACADEMY / STUDENTS / COACHES */}
      <nav ref={navRef} className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-start gap-2.5 min-h-0 text-sm select-none" aria-label="Main">
        {navigationItems.map(group => (
          <div key={group.group} className="flex flex-col gap-0.5">
            <div className="px-2 py-0.5 text-[10px] font-bold text-white/70 uppercase tracking-wider">{group.group}</div>
            <div className="flex flex-col gap-0.5">{group.items.map(renderLink)}</div>
          </div>
        ))}
      </nav>

      {/* Footer links, capacity widget and sign out */}
      <div className="mt-auto pt-2.5 border-t border-white/10 shrink-0 flex flex-col gap-2">
        <div className="flex flex-col gap-0.5">{footerNavItems.map(renderLink)}</div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-xs text-white/85 mb-1.5 font-medium">
            <span>Academy Batch Capacity</span>
            <span className="tabular-nums font-semibold text-white">{used} of {total}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-[--accent] transition-all"
              style={{ width: `${pct}%` }}
              role="progressbar"
              aria-valuenow={used}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label="Academy Batch Capacity"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push(`/${locale}/login`)}
          className="flex items-center gap-2 text-xs font-medium text-white/80 hover:text-white pt-1 transition-colors"
        >
          <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </div>
    </div>
  );
}
