import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTranslation } from '../i18n/translations';

const STORAGE_KEY = 'laresa_lang';
const LanguageContext = createContext(null);

function lookup(strings, key) {
  let v = strings;
  for (const k of key.split('.')) v = v?.[k];
  return v;
}

export function LanguageProvider({ children }) {
  const [locale, setLocaleState] = useState(() => {
    if (typeof window === 'undefined') return 'ar';
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';
  });

  const setLocale = useCallback((next) => {
    const value = next === 'en' ? 'en' : 'ar';
    setLocaleState(value);
    localStorage.setItem(STORAGE_KEY, value);
  }, []);

  const strings = getTranslation(locale);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', strings.dir);
    root.setAttribute('lang', locale);
  }, [locale, strings.dir]);

  /** t('a.b', { n: 3 }) — strings support {placeholders}; arrays/objects are returned as-is. */
  const t = useCallback(
    (key, vars) => {
      const v = lookup(strings, key);
      if (v === undefined || v === null) return key;
      if (typeof v !== 'string' || !vars) return v;
      return v.replace(/\{(\w+)\}/g, (m, name) => (vars[name] !== undefined ? String(vars[name]) : m));
    },
    [strings]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, dir: strings.dir, isRTL: strings.dir === 'rtl' }),
    [locale, setLocale, t, strings.dir]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
