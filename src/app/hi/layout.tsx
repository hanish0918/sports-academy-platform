import type { Metadata } from 'next';
import { I18nProvider } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'आर्मी स्पोर्ट्स अकादमी',
  description: 'एडमिन, कोच और पेरेंट्स के लिए स्पोर्ट्स अकादमी मैनेजमेंट सिस्टम',
};

export default function HiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="lang-hi">
      <a href="#main-content" className="skip-link">
        मुख्य सामग्री पर जाएं
      </a>
      <I18nProvider locale="hi">
        {children}
      </I18nProvider>
    </div>
  );
}
