"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';
import { PillButton } from '@/components/ui/PillButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { useTranslations } from '@/lib/i18n';

const roles = [
  {
    id: 'admin',
    label: 'auth.admin',
    icon: 'userCog',
    description: 'Full system access, manage all users, fees, attendance, and reports'
  },
  {
    id: 'coach',
    label: 'auth.coach',
    icon: 'userCheck',
    description: 'Manage your batches, mark attendance, view salary'
  },
  {
    id: 'parent',
    label: 'auth.parent',
    icon: 'users',
    description: 'Track your children\'s progress, fees, and attendance'
  },
];

export default function AuthClient({ locale }: { locale: 'en' | 'hi' }) {
  const router = useRouter();
  const t = useTranslations('auth');

  const [selectedRole, setSelectedRole] = useState<'admin' | 'coach' | 'parent'>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Simple mock authentication
    if (email && password) {
      router.push(`/${locale}/${selectedRole}`);
    } else {
      setError(t('invalidCredentials') || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 lg:p-8 bg-gradient-to-b from-gradient-start to-gradient-end">
      <div className="w-full max-w-md">
        {/* Role Selector */}
        <div className="mb-6" role="radiogroup" aria-labelledby="role-label">
          <h2 id="role-label" className="sr-only">{t('selectRole')}</h2>
          <div className="flex gap-3" role="group" aria-label={t('selectRole')}>
            {roles.map((role) => {
              const IconComponent = getIcon(role.icon as IconName);
              return (
                <button
                  key={role.id}
                  type="button"
                  role="radio"
                  aria-checked={selectedRole === role.id}
                  onClick={() => setSelectedRole(role.id as 'admin' | 'coach' | 'parent')}
                  className={cn(
                    'flex-1 flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all duration-250 ease-spring',
                    selectedRole === role.id
                      ? 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan'
                      : 'border-glass-border text-text-secondary hover:border-accent-cyan/50'
                  )}
                >
                  <div className="p-3 rounded-full bg-glass-fill border border-glass-border" aria-hidden="true">
                    {IconComponent && <IconComponent className="h-6 w-6" />}
                  </div>
                  <span className="font-semibold text-body">{t(role.label)}</span>
                  <p className="text-body-sm text-text-muted text-center max-w-xs">{t(role.label + 'Desc') || role.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Login Form */}
        <GlassCard className="p-6 lg:p-8">
          <div className="text-center mb-8">
            <h1 className="text-heading-xl font-bold text-text-primary mb-2">{t('signIn')}</h1>
            <p className="text-body text-text-secondary">{selectedRole === 'admin' ? 'Administrator login' : selectedRole === 'coach' ? 'Coach login' : 'Parent login'}</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-accent-red-50 border border-accent-red-200 text-accent-red-700 text-sm" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="label block mb-2">{t('email')}</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-glass-border bg-glass-fill text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-transparent transition-all"
                placeholder="admin@armysports.in"
                aria-describedby="email-hint"
              />
              <p id="email-hint" className="text-body-sm text-text-muted mt-1">Your academy email address</p>
            </div>

            <div>
              <label htmlFor="password" className="label block mb-2">{t('password')}</label>
              <input
                type="password"
                id="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-glass-border bg-glass-fill text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-transparent transition-all"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-glass-border text-accent-cyan focus:ring-accent-cyan accent-accent-cyan"
                />
                <span className="text-body-sm text-text-secondary">{t('rememberMe')}</span>
              </label>
              <button
                type="button"
                className="text-body-sm text-accent-cyan hover:underline"
                onClick={() => { /* Forgot password */ }}
              >
                {t('forgotPassword')}
              </button>
            </div>

            <PillButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              className="mt-2"
            >
              {t('signIn')}
            </PillButton>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}