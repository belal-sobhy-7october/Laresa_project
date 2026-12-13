import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Img from '../ui/Img';
import { useLanguage } from '../../context/LanguageContext';
import { uploadImageUrl } from '../../utils/imageUrls';

export default function CategoryTile({ category, count, className = '', aspect = 'aspect-[4/5]', size = 'md' }) {
  const { t, locale } = useLanguage();
  const primary = locale === 'en' ? category.name : category.nameAr || category.name;
  const secondary = locale === 'en' ? category.nameAr : category.name;
  return (
    <Link
      to={`/products?category=${category._id}`}
      className={`group relative block overflow-hidden rounded-[26px] bg-ink ${className}`}
    >
      <Img
        src={uploadImageUrl(category.image, 'categories')}
        alt=""
        className={`${aspect} h-full w-full`}
        imgClassName="group-hover:scale-[1.06] duration-[1200ms]"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
      <span className="absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-500 group-hover:bg-white group-hover:text-ink">
        <ArrowUpRight className="flip-rtl h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <span className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <span className="block font-serif text-sm italic text-gold-200/90" dir={locale === 'en' ? 'rtl' : 'ltr'}>{secondary}</span>
        <span className={`mt-1 block font-display font-medium text-white ${size === 'lg' ? 'text-2xl md:text-3xl' : 'text-xl md:text-[22px]'}`}>
          {primary}
        </span>
        {count !== undefined && count !== null ? (
          <span className="mt-2 inline-flex text-xs text-white/70">{t('home.productsCount', { n: count })}</span>
        ) : null}
      </span>
    </Link>
  );
}
