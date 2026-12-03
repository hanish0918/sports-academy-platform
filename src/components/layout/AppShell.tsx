"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { PillButton } from '@/components/ui/PillButton';
import { academyMetrics } from '@/data/fees';
import { ToastProvider } from '@/components/ui/Toast';

interface AppShellProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  headerActions?: React.ReactNode;
}

export function AppShell({
  children,
  header,
  headerActions
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ToastProvider>
    <div className="min-h-screen bg-app relative overflow-x-hidden">
      {/* 3 static decorative orbs behind panels (Phase 2 & Phase 6) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        {/* cyan #4FD6EE@.45 top-left (480px, blur 80px) */}
        <div
          className="absolute -top-20 left-12 w-[480px] h-[480px] rounded-full bg-[#4FD6EE]/45 blur-[80px]"
        />
        {/* blue #2F7BE0@.35 bottom-right (520px, blur 80px) */}
        <div
          className="absolute -bottom-20 right-8 w-[520px] h-[520px] rounded-full bg-[#2F7BE0]/35 blur-[80px]"
        />
        {/* teal #2BB5B0@.25 behind donut card (400px, blur 80px) */}
        <div
          className="absolute top-44 right-[4%] w-[400px] h-[400px] rounded-full bg-[#2BB5B0]/25 blur-[80px]"
        />
      </div>

      {/* Shell: 240px sidebar column on lg+, off-canvas drawer below lg */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] min-h-screen items-start relative z-10">
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
        )}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 h-screen w-[240px] overflow-hidden transition-transform duration-200',
            'lg:sticky lg:top-0 lg:z-30 lg:translate-x-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
          data-testid="sidebar"
          role="complementary"
          aria-label="Sidebar navigation"
        >
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </aside>

        <main className="min-w-0 p-3 sm:p-4 lg:p-6 flex flex-col gap-4" id="main-content">
          <div className="w-full max-w-[1280px] mx-auto">
            <TopBar onMenuClick={() => setSidebarOpen(true)} />
          </div>

          {/* Outer Glass Container: wraps greeting + page content (NO backdrop-filter!) */}
          <div
            className="glass-panel p-4 sm:p-6 max-w-[1280px] mx-auto w-full flex flex-col gap-6"
            data-testid="glass-panel"
          >
            {(header || headerActions) && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4" data-testid="main-header">
                <div className="min-w-0">{header}</div>
                {headerActions && <div className="flex flex-wrap items-center gap-3 flex-shrink-0">{headerActions}</div>}
              </div>
            )}
            <div className="w-full min-w-0" data-testid="main-content">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
    </ToastProvider>
  );
}

import { useNow } from '@/hooks/useNow';

export interface PageHeaderProps {
  title?: string;
  greeting?: string;
  subtitle?: string;
  timeAware?: boolean;
  locale?: string;
}

export function PageHeader({ title, greeting = 'Rajesh', subtitle, timeAware = true, locale = 'en' }: PageHeaderProps) {
  const now = useNow();
  const attentionCount = academyMetrics.waitingForReview + academyMetrics.urgentQueriesCount;

  let currentGreeting = 'Welcome back';
  let defaultSubtitle = `${attentionCount} things need your attention`;

  if (now) {
    if (timeAware) {
      const hour = now.getHours();
      currentGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    } else {
      currentGreeting = 'Good afternoon';
    }

    const weekday = new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long' }).format(now);
    defaultSubtitle = `${weekday} · ${attentionCount} things need your attention`;
  }

  const headingText = title || `${currentGreeting}, ${greeting}`;

  return (
    <div>
      <h1
        className="text-2xl font-bold text-[--text-strong] leading-tight"
        data-testid="greeting"
      >
        {headingText}
      </h1>
      <p
        className="text-sm font-medium text-[#113240] mt-1"
        data-testid="page-subtitle"
      >
        {subtitle || defaultSubtitle}
      </p>
    </div>
  );
}

export interface PageHeaderActionsProps {
  children: React.ReactNode;
}

export function PageHeaderActions({ children }: PageHeaderActionsProps) {
  return (
    <div className="flex items-center gap-3" data-testid="page-actions">
      {children}
    </div>
  );
}

export function AdminHeaderActions() {
  return (
    <div className="flex items-center gap-3">
      <PillButton
        variant="secondary"
        icon="activity"
        data-testid="activity-log"
        onClick={() => { window.location.href = `${window.location.pathname.startsWith('/hi') ? '/hi' : '/en'}/admin/activity`; }}
      >
        Activity log
      </PillButton>
      <PillButton
        variant="primary"
        icon="userPlus"
        data-testid="invite-coach"
        onClick={() => { window.location.href = `${window.location.pathname.startsWith('/hi') ? '/hi' : '/en'}/admin/coaches#invite`; }}
      >
        Invite coach
      </PillButton>
    </div>
  );
}
