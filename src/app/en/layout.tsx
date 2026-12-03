import type { Metadata } from 'next';
import { I18nProvider } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Army Sports Academy',
  description: 'Sports academy management system for admins, coaches, and parents',
};

export default function EnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <I18nProvider locale="en">
        {children}
      </I18nProvider>
    </>
  );
}
