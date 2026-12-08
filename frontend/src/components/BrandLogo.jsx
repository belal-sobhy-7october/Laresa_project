import { assetUrl } from '../utils/imageUrls';

/** Local brand mark used in the header, footer, and product detail fallback chrome. */
export default function BrandLogo({ className = 'h-10 w-auto', showText = true, inverted = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src={assetUrl('images/logo-mark.svg')} alt="" className={className} />
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={`font-headline-sm text-headline-sm font-bold tracking-tight ${inverted ? 'text-primary-fixed' : 'text-primary'}`}>
            لاريسا
          </span>
          <span className={`font-label-sm text-label-sm tracking-widest ${inverted ? 'text-secondary-fixed' : 'text-secondary'}`}>
            LARESA PATISSERIE
          </span>
        </span>
      )}
    </span>
  );
}
