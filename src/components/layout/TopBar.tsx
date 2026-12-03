"use client";

import React, { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui/PillButton';
import { SearchField } from '@/components/ui/SearchField';
import { sampleNotifications } from '@/data/sample';

interface TopBarProps {
  onMenuClick?: () => void;
  compact?: boolean;
}

const ACCENTS = [
  { name: 'Teal', value: '#1fb0d8', bg: 'bg-[#1fb0d8]' },
  { name: 'Olive', value: '#588157', bg: 'bg-[#588157]' },
  { name: 'Navy', value: '#2b4162', bg: 'bg-[#2b4162]' },
];

export function TopBar({ onMenuClick, compact = false }: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accentOpen, setAccentOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeAccent, setActiveAccent] = useState('#1fb0d8');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');

  const notificationsRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const unreadCount = sampleNotifications.filter(n => !n.read).length;

  useEffect(() => {
    // Detect locale from pathname
    if (pathname.startsWith('/hi')) {
      setLanguage('hi');
    } else {
      setLanguage('en');
    }
  }, [pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (accentRef.current && !accentRef.current.contains(e.target as Node)) {
        setAccentOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAccentChange = (color: string) => {
    setActiveAccent(color);
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--color-cyan', color);
    setAccentOpen(false);
  };

  const handleLanguageChange = (lang: 'en' | 'hi') => {
    setLanguage(lang);
    const segments = pathname.split('/').filter(Boolean);
    if (segments[0] === 'en' || segments[0] === 'hi') {
      segments[0] = lang;
    } else {
      segments.unshift(lang);
    }
    router.push('/' + segments.join('/'));
  };

  return (
    <header
      className="glass-topbar sticky top-4 z-20 flex h-14 items-center gap-3 rounded-2xl px-4"
      data-testid="topbar"
      role="banner"
    >
      {/* Mobile Menu Toggle Button */}
      <button
        type="button"
        className="flex lg:hidden p-2 text-[--text-strong] rounded-xl hover:bg-white/30"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Left: Search with internal ⌘K chip (Audit #18) */}
      <div className="relative max-w-xl flex-1">
        <SearchField
          placeholder="Search students, coaches, invoices..."
          hint="⌘K"
          onSearch={(value) => {
            console.log('Search:', value);
          }}
        />
      </div>

      {/* Right: Actions */}
      <div className="ml-auto flex items-center gap-2 flex-shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <IconButton
            icon="bell"
            aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
            variant="secondary"
            className="relative"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
          >
            {unreadCount > 0 && (
              <span className="notif-badge" aria-hidden="true">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </IconButton>

          {notificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 md:w-96 glass-card glass-card-elevated z-50 animate-fade-in p-2 rounded-2xl">
              <div className="p-3 border-b border-white/20 flex items-center justify-between">
                <h3 className="font-semibold text-[--text-strong]">Notifications</h3>
                <span className="text-xs text-[--text-muted]">{unreadCount} unread</span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-white/10 text-sm">
                {sampleNotifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-white/30 transition-colors">
                    <p className="font-medium text-[--text-strong]">{n.title}</p>
                    <p className="text-xs text-[--text-muted] mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Circular Accent Switcher Popover (Audit #24) */}
        <div className="relative" ref={accentRef}>
          <button
            type="button"
            onClick={() => setAccentOpen(!accentOpen)}
            aria-label="Change accent color theme"
            className="flex size-9 items-center justify-center rounded-xl bg-white/40 border border-white/60 hover:bg-white/60 transition-all shadow-sm"
          >
            <span
              className="size-5 rounded-full ring-2 ring-white shadow-sm transition-transform hover:scale-110"
              style={{ background: 'conic-gradient(from 0deg, #38bdf8, #818cf8, #c084fc, #f472b6, #fb7185, #f59e0b, #4ade80, #38bdf8)' }}
            />
          </button>

          {accentOpen && (
            <div className="absolute right-0 top-full mt-2 glass-card p-3 rounded-2xl shadow-xl z-50 flex items-center gap-2.5">
              {ACCENTS.map((acc) => (
                <button
                  key={acc.name}
                  type="button"
                  onClick={() => handleAccentChange(acc.value)}
                  title={acc.name}
                  aria-label={`Select ${acc.name} accent`}
                  className={cn(
                    'size-6 rounded-full transition-all ring-2',
                    acc.bg,
                    activeAccent === acc.value
                      ? 'ring-[--text-strong] scale-110'
                      : 'ring-white/80 hover:scale-105'
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* Language Segmented Toggle */}
        <div className="flex items-center rounded-xl bg-white/10 p-0.5 border border-white/20 text-xs font-semibold" role="group" aria-label="Select language">
          <button
            type="button"
            className={cn(
              'px-2.5 py-1 rounded-lg transition-colors',
              language === 'en' ? 'bg-[--accent] text-white shadow-sm font-bold' : 'text-white/70 hover:text-white'
            )}
            onClick={() => handleLanguageChange('en')}
            aria-pressed={language === 'en'}
          >
            EN
          </button>
          <button
            type="button"
            className={cn(
              'px-2.5 py-1 rounded-lg transition-colors',
              language === 'hi' ? 'bg-[--accent] text-white shadow-sm font-bold' : 'text-white/70 hover:text-white'
            )}
            onClick={() => handleLanguageChange('hi')}
            aria-pressed={language === 'hi'}
          >
            HI
          </button>
        </div>

        {/* User Menu with Stacked Name/Role and Sign Out (Audit #16, #26) */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-full p-1 pr-3 hover:bg-white/10 transition-colors"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-expanded={userMenuOpen}
            aria-haspopup="true"
          >
            <span className="grid size-9 place-items-center rounded-full bg-[--accent] text-sm font-semibold text-white shadow-sm">
              RK
            </span>
            <span className="flex flex-col text-left leading-tight hidden sm:flex">
              <span className="text-[14px] font-semibold text-white/95">Rajesh Kumar</span>
              <span className="text-[11px] text-white/70 font-medium">Administrator</span>
            </span>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 glass-card p-2 rounded-2xl shadow-xl z-50 animate-fade-in text-sm">
              <div className="px-3 py-2 border-b border-white/20">
                <p className="font-semibold text-[--text-strong]">Rajesh Kumar</p>
                <p className="text-xs text-[--text-muted]">admin@armysports.in</p>
              </div>
              <div className="py-1">
                <a
                  href="/admin/profile"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-[--text-strong] hover:bg-white/30 transition-colors"
                >
                  Profile
                </a>
                <a
                  href="/admin/settings"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-[--text-strong] hover:bg-white/30 transition-colors"
                >
                  Settings
                </a>
              </div>
              <div className="pt-1 border-t border-white/20">
                {/* Sign Out moved here from Sidebar (Audit #26) */}
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50/50 font-medium transition-colors"
                  onClick={() => {
                    console.log('Signed out');
                  }}
                >
                  <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
