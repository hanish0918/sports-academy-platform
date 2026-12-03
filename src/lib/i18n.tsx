"use client";

// Client-side i18n for static export
import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import enMessages from '../messages/en.json';

export type Locale = 'en' | 'hi';

export const locales = ['en', 'hi'] as const;
export const defaultLocale: Locale = 'en';

interface TranslationMessages {
  [key: string]: string | TranslationMessages;
}

interface I18nContextType {
  locale: Locale;
  t: (key: string, values?: Record<string, string | number>) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function useTranslations(namespace?: string) {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslations must be used within an I18nProvider');
  }

  const { t } = context;

  return (key: string, values?: Record<string, string | number>) => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return t(fullKey, values);
  };
}

export function useLocale() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useLocale must be used within an I18nProvider');
  }
  return context.locale;
}

export function I18nProvider({ children, locale: initialLocale }: { children: ReactNode; locale: Locale }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [messages, setMessages] = useState<TranslationMessages>(initialLocale === 'en' ? (enMessages as TranslationMessages) : {});

  useEffect(() => {
    // Load messages for the current locale
    import(`../messages/${locale}.json`).then(module => {
      setMessages(module.default);
    }).catch(() => {
      // Fallback to English
      import(`../messages/en.json`).then(module => {
        setMessages(module.default);
      });
    });
  }, [locale]);

  const t = (key: string, values?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value: string | TranslationMessages = messages;

    for (const k of keys) {
      if (typeof value === 'object' && value !== null && k in value) {
        value = (value as TranslationMessages)[k];
      } else {
        // Fallback to key if translation not found
        return key;
      }
    }

    if (typeof value !== 'string') {
      return key;
    }

    // Replace placeholders
    if (values) {
      return Object.entries(values).reduce(
        (str, [k, v]) => str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
        value
      );
    }

    return value;
  };

  return (
    <I18nContext.Provider value={{ locale, t, setLocale }}>
      {children}
    </I18nContext.Provider>
  );
}