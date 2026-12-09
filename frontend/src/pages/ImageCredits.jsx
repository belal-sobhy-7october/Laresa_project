import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import credits from '../data/imageCredits.json';

const LICENSE_URLS = {
  by: (v) => `https://creativecommons.org/licenses/by/${v}/`,
  'by-sa': (v) => `https://creativecommons.org/licenses/by-sa/${v}/`,
  cc0: () => 'https://creativecommons.org/publicdomain/zero/1.0/',
};

function licenseLabel(license, version) {
  return license === 'cc0' ? 'CC0 1.0' : `CC ${license.toUpperCase()} ${version}`;
}

export default function ImageCredits() {
  const { locale } = useLanguage();
  const ar = locale === 'ar';
  usePageTitle(ar ? 'حقوق الصور' : 'Image credits');

  return (
    <section className="max-w-4xl mx-auto px-4 py-12" aria-labelledby="credits-title">
      <h1 id="credits-title" className="font-display text-3xl font-semibold text-laresa-cocoa">
        {ar ? 'حقوق الصور' : 'Image credits'}
      </h1>
      <p className="mt-2 text-laresa-cocoa/70">
        {ar
          ? 'صور المنتجات والأقسام صور توضيحية بتراخيص مفتوحة، وده بيان بأصحابها ورخصها.'
          : 'Product and category photos are illustrative, openly licensed images. Their authors and licenses are listed below.'}
      </p>
      <ul className="mt-8 divide-y divide-laresa-sand/60">
        {credits.map((c) => {
          const licUrl = LICENSE_URLS[c.license]?.(c.license_version);
          return (
            <li key={c.path} className="py-3 text-sm text-laresa-cocoa/80" dir="ltr">
              <a href={c.source} target="_blank" rel="noopener noreferrer" className="font-medium text-laresa-cocoa hover:underline">
                {c.title}
              </a>
              {c.creator ? <> by {c.creator}</> : null}
              {' · '}
              {licUrl ? (
                <a href={licUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {licenseLabel(c.license, c.license_version)}
                </a>
              ) : (
                licenseLabel(c.license, c.license_version)
              )}
              {' · resized'}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
