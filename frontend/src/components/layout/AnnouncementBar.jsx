import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

export default function AnnouncementBar() {
  const { t, locale, setLocale } = useLanguage();
  const messages = t('announce');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % messages.length), 4500);
    return () => clearInterval(id);
  }, [messages.length]);

  return (
    <div className="relative z-50 bg-ink text-cream-50">
      <div className="shell flex h-9 items-center justify-between gap-4 text-[12.5px]">
        <span className="hidden w-24 md:block" aria-hidden="true" />
        <div className="relative h-5 flex-1 overflow-hidden text-center" aria-live="off">
          {messages.map((m, i) => (
            <p
              key={m}
              className={`absolute inset-0 transition-all duration-700 ease-out-expo ${
                i === index ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
              } text-cream-50/85`}
            >
              {m}
            </p>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
          className="hidden w-24 text-end text-cream-50/80 transition-colors hover:text-gold-300 md:block"
          lang={locale === 'ar' ? 'en' : 'ar'}
        >
          {t('common.language')}
        </button>
      </div>
    </div>
  );
}
