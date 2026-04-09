import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, getTranslation } from '../i18n/translations';

const STORAGE_KEY = 'laresa_lang';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [locale, setLocaleState] = useState(() => {
    if (typeof window === 'undefined') return 'ar';
    return localStorage.getItem(STORAGE_KEY) || 'ar';
  });

  const setLocale = useCallback((next) => {
    const value = next === 'en' ? 'en' : 'ar';
    setLocaleState(value);
    localStorage.setItem(STORAGE_KEY, value);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const strings = getTranslation(locale);
    root.setAttribute('dir', strings.dir);
    root.setAttribute('lang', locale === 'ar' ? 'ar' : 'en');
  }, [locale]);

  const t = useCallback((key) => {
    const strings = getTranslation(locale);
    const keys = key.split('.');
    let v = strings;
    for (const k of keys) v = v?.[k];
    return v ?? key;
  }, [locale]);

  const value = { locale, setLocale, t, dir: getTranslation(locale).dir };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
