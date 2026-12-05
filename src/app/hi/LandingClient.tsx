"use client";

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { getIcon, type IconName } from '@/components/ui/Icons';
import { PillButton } from '@/components/ui/PillButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { useTranslations } from '@/lib/i18n';

export default function LandingClient({ locale }: { locale: 'en' | 'hi' }) {
  const t = useTranslations('landing');

  return (
    <div className="min-h-screen bg-gradient-to-b from-gradient-start to-gradient-end">
      {/* Hero Section */}
      <section className="min-h-[80vh] flex items-center justify-center px-4 lg:px-8" aria-labelledby="hero-title">
        <div className="max-w-4xl mx-auto text-center">
          <span className="landing-hero-badge inline-block px-4 py-2 rounded-full bg-accent-cyan/10 text-accent-cyan text-sm font-medium mb-6">
            {t('hero.badge')}
          </span>

          <h1 id="hero-title" className="text-5xl lg:text-7xl font-bold text-text-primary mb-6 leading-tight">
            {t('hero.title')}
          </h1>

          <p className="text-xl lg:text-2xl text-text-secondary mb-10 max-w-2xl mx-auto leading-relaxed">
            {t('hero.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href={`/${locale}/auth`}>
              <PillButton variant="primary" size="lg" icon="arrowRight" iconPosition="right">
                {t('hero.ctaPrimary')}
              </PillButton>
            </Link>
            <PillButton variant="secondary" size="lg" icon="target">
              {t('hero.ctaSecondary')}
            </PillButton>
          </div>
        </div>
      </section>

      {/* Simple CTA Section */}
      <section className="py-20 px-4 lg:px-8" aria-labelledby="cta-title">
        <div className="max-w-3xl mx-auto text-center">
          <h2 id="cta-title" className="text-3xl lg:text-4xl font-bold text-text-primary mb-4">
            {t('cta.title')}
          </h2>
          <p className="text-lg text-text-secondary mb-8">
            {t('cta.subtitle')}
          </p>
          <Link href={`/${locale}/auth`}>
            <PillButton variant="primary" size="lg" icon="arrowRight" iconPosition="right">
              {t('cta.button')}
            </PillButton>
          </Link>
        </div>
      </section>
    </div>
  );
}