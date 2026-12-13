import Breadcrumbs from '../../components/ui/Breadcrumbs';
import { useLanguage } from '../../context/LanguageContext';
import usePageTitle from '../../hooks/usePageTitle';
import credits from '../../data/imageCredits.json';

const LICENSES = {
  by: (v) => [`CC BY ${v}`, `https://creativecommons.org/licenses/by/${v}/`],
  'by-sa': (v) => [`CC BY-SA ${v}`, `https://creativecommons.org/licenses/by-sa/${v}/`],
  cc0: () => ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  pdm: () => ['Public Domain Mark 1.0', 'https://creativecommons.org/publicdomain/mark/1.0/'],
  unsplash: () => ['Unsplash License', 'https://unsplash.com/license'],
  pexels: () => ['Pexels License', 'https://www.pexels.com/license/'],
  freepik: () => ['Freepik Free License', 'https://www.freepik.com/legal/terms-of-use'],
};

const GROUPS = ['hero', 'categories', 'products'];

export default function ImageCredits() {
  const { t } = useLanguage();
  usePageTitle(t('credits.title'));
  const groups = GROUPS.map((kind) => [kind, credits.filter((c) => c.kind === kind)]).filter(([, list]) => list.length);

  return (
    <div className="shell max-w-4xl pb-8 pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t('common.home'), to: '/' }, { label: t('credits.title') }]} />
      <h1 className="mt-6 text-display-lg">{t('credits.title')}</h1>
      <p className="mt-3 max-w-2xl text-pretty text-[15px] leading-7 text-ink-500">{t('credits.body')}</p>

      {groups.map(([kind, list]) => (
        <section key={kind} className="mt-12">
          <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-400">{t(`credits.groups.${kind}`)}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-[24px] border border-line bg-white">
            {list.map((c) => {
              const [label, url] = (LICENSES[c.license] || (() => [c.license, null]))(c.license_version);
              return (
                <li key={c.path} className="flex flex-col gap-1 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6" dir="ltr">
                  <span className="min-w-0">
                    <a href={c.source} target="_blank" rel="noopener noreferrer" className="font-medium text-ink hover:underline">
                      {c.title || 'Untitled'}
                    </a>
                    {c.creator ? <span className="text-ink-500"> — {c.creator}</span> : null}
                  </span>
                  <span className="shrink-0 text-xs text-ink-400">
                    {url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">{label}</a>
                    ) : (
                      label
                    )}
                    {' · '}
                    {c.modified || 'resized'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
