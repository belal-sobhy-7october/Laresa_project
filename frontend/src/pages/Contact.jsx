import { MapPin, Phone, MessageCircle, ExternalLink, Facebook } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

const MAP_EMBED_URL = 'https://www.google.com/maps/embed?url=' + encodeURIComponent('https://maps.app.goo.gl/DuQAYmY9EWGKCSrT7');
const MAP_LINK = 'https://maps.app.goo.gl/DuQAYmY9EWGKCSrT7';
const FACEBOOK_GROUP = 'https://www.facebook.com/groups/349734072379544';
const PHONE = '01065132120';
const WHATSAPP_NUMBER = '201065132120';

const cardHover = 'transition-all duration-300 hover:shadow-card-hover hover:border-laresa-warm/40 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2';

export default function Contact() {
  const { t } = useLanguage();
  usePageTitle(t('contact.title'));

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 md:py-16">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-laresa-cocoa mb-2">{t('contact.title')}</h1>
      <p className="text-laresa-cocoa/80 mb-10 max-w-xl">
        {t('contact.intro')}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-center gap-3 p-4 rounded-2xl bg-white border border-laresa-sand shadow-card text-laresa-cocoa ${cardHover}`}
          aria-label={t('contact.whatsapp')}
        >
          <div className="p-2.5 rounded-full bg-[#25D366]/15 text-[#25D366]">
            <MessageCircle className="w-5 h-5" strokeWidth={2} />
          </div>
          <span className="font-medium">{t('contact.whatsapp')}</span>
        </a>
        <a
          href={`tel:${PHONE}`}
          className={`flex items-center justify-center gap-3 p-4 rounded-2xl bg-white border border-laresa-sand shadow-card text-laresa-cocoa ${cardHover}`}
          aria-label={t('contact.call')}
        >
          <div className="p-2.5 rounded-full bg-laresa-sand/50 text-laresa-brown">
            <Phone className="w-5 h-5" strokeWidth={2} />
          </div>
          <span className="font-medium">{t('contact.call')}</span>
        </a>
        <a
          href={FACEBOOK_GROUP}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-center gap-3 p-4 rounded-2xl bg-white border border-laresa-sand shadow-card text-laresa-cocoa ${cardHover}`}
          aria-label={t('contact.facebookGroup')}
        >
          <div className="p-2.5 rounded-full bg-[#1877F2]/15 text-[#1877F2]">
            <Facebook className="w-5 h-5" strokeWidth={2} />
          </div>
          <span className="font-medium">{t('contact.facebookGroup')}</span>
        </a>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-laresa-sand shadow-card mb-10 text-center">
        <p className="text-laresa-cocoa/80 text-sm mb-1">{t('contact.phoneLabel')}</p>
        <a href={`tel:${PHONE}`} className="font-display text-xl font-semibold text-laresa-brown hover:text-laresa-cocoa transition-colors">
          {PHONE}
        </a>
      </div>

      <div className="rounded-2xl overflow-hidden border border-laresa-sand shadow-card bg-white">
        <div className="p-4 border-b border-laresa-sand flex items-center gap-2 flex-wrap">
          <MapPin className="w-5 h-5 text-laresa-brown flex-shrink-0" />
          <span className="font-medium text-laresa-cocoa">{t('contact.mapTitle')}</span>
          <a
            href={MAP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mr-auto text-sm text-laresa-brown hover:underline flex items-center gap-1 transition-colors"
          >
            {t('contact.openMap')}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        <div className="aspect-video w-full">
          <iframe
            title={t('contact.mapA11y')}
            src={MAP_EMBED_URL}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full min-h-[240px]"
          />
        </div>
      </div>

      <p className="text-center text-laresa-cocoa/70 text-sm mt-8">
        {t('contact.thanks')}
      </p>
    </div>
  );
}
