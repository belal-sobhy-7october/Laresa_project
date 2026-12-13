import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Banknote, Truck, MessageCircle, Sparkles } from 'lucide-react';
import Img from '../../components/ui/Img';
import Reveal from '../../components/ui/Reveal';
import Price from '../../components/ui/Price';
import SectionHeading from '../../components/ui/SectionHeading';
import { AccordionItem } from '../../components/ui/Accordion';
import CategoryTile from '../../components/product/CategoryTile';
import ProductRail from '../../components/product/ProductRail';
import ProductGrid from '../../components/product/ProductGrid';
import { useLanguage } from '../../context/LanguageContext';
import { useCategories, useCategoryCounts, useProducts } from '../../hooks/useCatalog';
import usePageTitle from '../../hooks/usePageTitle';
import { assetUrl, uploadImageUrl } from '../../utils/imageUrls';
import { FEATURED_CATEGORY_SLUGS, whatsappLink } from '../../lib/site';

const VALUE_ICONS = [Leaf, Banknote, Truck, MessageCircle];

function Hero({ productTotal, categoryTotal }) {
  const { t } = useLanguage();
  return (
    <section className="relative isolate overflow-hidden bg-ink text-cream-50">
      <Img
        src={assetUrl('images/hero/hero-1.jpg')}
        alt=""
        loading="eager"
        fetchPriority="high"
        fallback={false}
        bg="bg-ink"
        className="absolute inset-0 h-full w-full"
        imgClassName="animate-ken-burns"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10 md:bg-gradient-to-l md:from-ink/95 md:via-ink/60 md:to-ink/5 rtl:md:bg-gradient-to-l ltr:md:bg-gradient-to-r" aria-hidden="true" />
      <div className="grain absolute inset-0" aria-hidden="true" />

      <div className="shell relative flex min-h-[calc(100svh-8rem)] flex-col justify-end pb-14 pt-40 md:min-h-[min(82vh,760px)] md:justify-center md:pb-20 md:pt-20">
        <div className="max-w-xl animate-fade-up">
          <p className="font-serif text-lg italic tracking-wide text-gold-300 md:text-xl">{t('home.heroEyebrow')}</p>
          <h1 className="mt-4 text-balance text-display-2xl font-medium text-cream-50">
            {t('home.heroTitle')}
            <span className="block text-gold-300">{t('home.heroTitleAccent')}</span>
          </h1>
          <p className="mt-6 max-w-lg text-pretty text-base leading-8 text-cream-50/75 md:text-[17px]">{t('home.heroBody')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/products" className="btn btn-lg btn-gold">
              {t('home.heroCta')}
              <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
            </Link>
            <Link to="/categories" className="btn btn-lg btn-glass">
              {t('home.heroCtaSecondary')}
            </Link>
          </div>
        </div>

        <dl className="mt-14 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6 md:mt-20">
          <div>
            <dt className="text-xs text-cream-50/60">{t('home.heroStatProducts')}</dt>
            <dd className="num mt-1 font-display text-2xl text-cream-50 md:text-3xl">{productTotal ? `${productTotal}+` : '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-cream-50/60">{t('home.heroStatCategories')}</dt>
            <dd className="num mt-1 font-display text-2xl text-cream-50 md:text-3xl">{categoryTotal || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-cream-50/60">{t('home.heroStatPayment')}</dt>
            <dd className="mt-1.5 inline-flex items-center gap-1.5 font-display text-lg text-gold-300 md:text-xl">
              <Banknote className="h-5 w-5" aria-hidden="true" /> COD
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function CategoryShowcase({ categories, counts }) {
  if (!categories.length) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton aspect-[3/4] rounded-[26px]" />
        ))}
      </div>
    );
  }
  const [a, b, ...rest] = categories;
  return (
    <div className="space-y-3 md:space-y-5">
      <div className="grid gap-3 md:grid-cols-2 md:gap-5">
        {[a, b].filter(Boolean).map((c, i) => (
          <Reveal key={c._id} delay={i * 80}>
            <CategoryTile category={c} count={counts[c._id]} aspect="aspect-[16/11] md:aspect-[16/10]" size="lg" />
          </Reveal>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-5">
        {rest.map((c, i) => (
          <Reveal key={c._id} delay={i * 70} className={i === rest.length - 1 && rest.length % 2 === 1 ? 'col-span-2 md:col-span-1' : ''}>
            <CategoryTile
              category={c}
              count={counts[c._id]}
              aspect={i === rest.length - 1 && rest.length % 2 === 1 ? 'aspect-[16/9] md:aspect-[3/4]' : 'aspect-[3/4]'}
            />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function SyrianStory({ category }) {
  const { t } = useLanguage();
  const { products } = useProducts({ category: category?._id, limit: 3, sort: '-createdAt' }, { enabled: !!category });
  if (!category) return null;
  return (
    <section className="shell mt-24 lg:mt-32">
      <div className="grid overflow-hidden rounded-[32px] bg-blush-100 lg:grid-cols-2">
        <Reveal className="relative min-h-[320px] lg:min-h-[560px]">
          <Img src={assetUrl('images/hero/hero-3.jpg')} alt="" fallback={false} bg="bg-blush-200" className="absolute inset-0 h-full w-full" />
        </Reveal>
        <div className="flex flex-col justify-center p-8 md:p-12 lg:p-16">
          <p className="font-serif text-lg italic text-gold-600">{t('home.storyEyebrow')}</p>
          <h2 className="mt-3 text-display-lg">{t('home.storyTitle')}</h2>
          <p className="mt-4 max-w-md text-pretty text-[15px] leading-8 text-ink-500 md:text-base">{t('home.storyBody')}</p>
          <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {products.map((p) => (
              <li key={p._id}>
                <Link to={`/products/${p._id}`} className="group flex items-center gap-4 py-3.5">
                  <Img src={uploadImageUrl(p.imageCover, 'products')} alt="" className="h-14 w-14 shrink-0 rounded-2xl" />
                  <span className="line-clamp-1 flex-1 text-[15px] group-hover:text-gold-700">{p.title}</span>
                  <Price product={p} size="sm" />
                </Link>
              </li>
            ))}
          </ul>
          <Link to={`/products?category=${category._id}`} className="btn btn-lg btn-primary mt-9 self-start">
            {t('home.storyCta')}
            <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Values() {
  const { t } = useLanguage();
  const values = t('home.values');
  return (
    <section className="shell mt-24 lg:mt-32" aria-labelledby="values-title">
      <h2 id="values-title" className="sr-only">{t('home.valuesTitle')}</h2>
      <div className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {values.map((v, i) => {
          const Icon = VALUE_ICONS[i] || Sparkles;
          return (
            <Reveal key={v.title} delay={i * 80} className="bg-cream-50 p-7 md:p-8">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold-50 text-gold-600 ring-1 ring-gold-200/60">
                <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg">{v.title}</h3>
              <p className="mt-2 text-[14.5px] leading-7 text-ink-500">{v.body}</p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function RamadanBanner({ category }) {
  const { t } = useLanguage();
  if (!category) return null;
  return (
    <section className="shell mt-24 lg:mt-32">
      <Reveal className="relative isolate overflow-hidden rounded-[32px] bg-ink text-cream-50">
        <Img src={assetUrl('images/hero/hero-5.jpg')} alt="" fallback={false} bg="bg-ink" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/20 md:bg-gradient-to-l md:from-ink/90 md:via-ink/55 md:to-transparent ltr:md:bg-gradient-to-r" aria-hidden="true" />
        <div className="relative flex min-h-[440px] flex-col justify-end p-8 md:min-h-[480px] md:justify-center md:p-14 lg:p-20">
          <p className="font-serif text-lg italic text-gold-300">{t('home.ramadanEyebrow')}</p>
          <h2 className="mt-3 max-w-md text-display-xl text-cream-50">{t('home.ramadanTitle')}</h2>
          <p className="mt-4 max-w-md text-pretty text-[15px] leading-8 text-cream-50/75 md:text-base">{t('home.ramadanBody')}</p>
          <Link to={`/products?category=${category._id}`} className="btn btn-lg btn-light mt-8 self-start">
            {t('home.ramadanCta')}
            <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

function Faq() {
  const { t } = useLanguage();
  const faq = t('home.faq');
  return (
    <section id="faq" className="shell mt-24 scroll-mt-28 lg:mt-32">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow={t('home.faqEyebrow')} title={t('home.faqTitle')} />
          <div className="mt-8 border-t border-line">
            {faq.map((item, i) => (
              <AccordionItem key={item.q} title={item.q} defaultOpen={i === 0}>
                {item.a}
              </AccordionItem>
            ))}
          </div>
        </div>
        <Reveal className="relative self-start overflow-hidden rounded-[32px] bg-ink p-8 text-cream-50 grain md:p-10">
          <span className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-gold-500/20 blur-3xl" aria-hidden="true" />
          <MessageCircle className="h-10 w-10 text-gold-300" strokeWidth={1.4} aria-hidden="true" />
          <h3 className="mt-6 text-2xl text-cream-50 md:text-3xl">{t('home.whatsappTitle')}</h3>
          <p className="mt-3 text-[15px] leading-8 text-cream-50/70">{t('home.whatsappBody')}</p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-gold mt-8">
            {t('home.whatsappCta')}
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useLanguage();
  usePageTitle(t('brand.tagline') ? `${t('brand.name')} · ${t('brand.tagline')}` : t('brand.name'), t('brand.description'));
  const { categories } = useCategories();
  const counts = useCategoryCounts(categories);
  const featured = useProducts({ limit: 10, sort: '-sold,-createdAt' });
  const arrivals = useProducts({ limit: 8, sort: '-createdAt' });
  const bySlug = (slug) => categories.find((c) => c.slug === slug);

  return (
    <>
      <Hero productTotal={featured.total} categoryTotal={categories.length} />

      <section className="shell mt-20 lg:mt-28" aria-labelledby="cat-title">
        <SectionHeading
          eyebrow={t('home.categoriesEyebrow')}
          title={<span id="cat-title">{t('home.categoriesTitle')}</span>}
          body={t('home.categoriesBody')}
          action={
            <Link to="/categories" className="link-underline text-[15px]">
              {t('common.viewAll')}
              <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <div className="mt-10">
          <CategoryShowcase categories={categories} counts={counts} />
        </div>
      </section>

      <section className="shell mt-24 lg:mt-32" aria-labelledby="featured-title">
        <SectionHeading
          eyebrow={t('home.featuredEyebrow')}
          title={<span id="featured-title">{t('home.featuredTitle')}</span>}
          className="mb-10"
        />
        <ProductRail products={featured.products} loading={featured.loading} label={t('home.featuredTitle')} />
      </section>

      <SyrianStory category={bySlug(FEATURED_CATEGORY_SLUGS.syrian)} />

      <Values />

      <section className="shell mt-24 lg:mt-32" aria-labelledby="arrivals-title">
        <SectionHeading
          eyebrow={t('home.arrivalsEyebrow')}
          title={<span id="arrivals-title">{t('home.arrivalsTitle')}</span>}
          action={
            <Link to="/products" className="link-underline text-[15px]">
              {t('nav.allProducts')}
              <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
            </Link>
          }
          className="mb-10"
        />
        <ProductGrid products={arrivals.products} loading={arrivals.loading} />
      </section>

      <RamadanBanner category={bySlug(FEATURED_CATEGORY_SLUGS.ramadan)} />

      <Faq />
    </>
  );
}
