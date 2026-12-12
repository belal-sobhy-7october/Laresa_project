import { MessageCircle, Phone, Users, ArrowUpRight, Clock, Banknote, Truck } from 'lucide-react';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import Img from '../../components/ui/Img';
import Reveal from '../../components/ui/Reveal';
import { AccordionItem } from '../../components/ui/Accordion';
import { useLanguage } from '../../context/LanguageContext';
import usePageTitle from '../../hooks/usePageTitle';
import { FACEBOOK_GROUP, PHONE_DISPLAY, PHONE_TEL, whatsappLink } from '../../lib/site';
import { assetUrl } from '../../utils/imageUrls';

export default function Contact() {
  const { t } = useLanguage();
  usePageTitle(t('contact.title'), t('contact.body'));

  const channels = [
    { icon: MessageCircle, title: t('contact.whatsapp'), body: t('contact.whatsappBody'), value: PHONE_DISPLAY, href: whatsappLink(), tone: 'bg-ink text-cream-50', iconTone: 'bg-pistachio-500/20 text-pistachio-100', sub: 'text-cream-50/60', external: true },
    { icon: Phone, title: t('contact.phone'), body: t('contact.phoneBody'), value: PHONE_DISPLAY, href: `tel:${PHONE_TEL}`, tone: 'bg-white border border-line', iconTone: 'bg-gold-50 text-gold-600 ring-1 ring-gold-200/60', sub: 'text-ink-500' },
    { icon: Users, title: t('contact.facebook'), body: t('contact.facebookBody'), value: 'Facebook', href: FACEBOOK_GROUP, tone: 'bg-white border border-line', iconTone: 'bg-gold-50 text-gold-600 ring-1 ring-gold-200/60', sub: 'text-ink-500', external: true },
  ];
  const facts = [
    [Clock, t('home.values')[3]?.title],
    [Banknote, t('home.values')[1]?.title],
    [Truck, t('home.values')[2]?.title],
  ];

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-ink text-cream-50">
        <Img src={assetUrl('images/hero/hero-4.jpg')} alt="" loading="eager" fallback={false} bg="bg-ink" className="absolute inset-0 h-full w-full" imgClassName="!opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" aria-hidden="true" />
        <div className="grain absolute inset-0" aria-hidden="true" />
        <div className="shell relative pb-16 pt-8 md:pb-24 md:pt-10">
          <Breadcrumbs items={[{ label: t('common.home'), to: '/' }, { label: t('contact.title') }]} className="[&_a]:text-cream-50/60 [&_a:hover]:text-cream-50 [&_span]:text-cream-50/80" />
          <div className="mt-14 max-w-2xl md:mt-20">
            <p className="font-serif text-lg italic text-gold-300">{t('contact.eyebrow')}</p>
            <h1 className="mt-3 text-display-xl text-cream-50">{t('contact.title')}</h1>
            <p className="mt-5 max-w-xl text-pretty text-base leading-8 text-cream-50/75 md:text-[17px]">{t('contact.body')}</p>
          </div>
        </div>
      </section>

      <section className="shell relative z-10 -mt-8 md:-mt-12">
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {channels.map(({ icon: Icon, title, body, value, href, tone, iconTone, sub, external }, i) => (
            <Reveal key={title} delay={i * 80}>
              <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`group flex h-full flex-col rounded-[28px] p-7 shadow-card transition-transform duration-300 hover:-translate-y-1 ${tone}`}
              >
                <div className="flex items-start justify-between">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${iconTone}`}>
                    <Icon className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="flip-rtl h-5 w-5 opacity-40 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </div>
                <h2 className="mt-8 text-xl">{title}</h2>
                <p className={`mt-1.5 text-sm leading-6 ${sub}`}>{body}</p>
                <p className="num mt-6 font-display text-lg" dir="ltr">{value}</p>
              </a>
            </Reveal>
          ))}
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {facts.map(([Icon, label]) => (
            <li key={label} className="flex items-center gap-3 rounded-2xl bg-cream-200/70 px-5 py-4 text-sm text-ink-600">
              <Icon className="h-5 w-5 shrink-0 text-gold-600" strokeWidth={1.6} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="shell mt-20 max-w-3xl lg:mt-28">
        <h2 className="text-center text-display-lg">{t('home.faqTitle')}</h2>
        <div className="mt-8 border-t border-line">
          {t('home.faq').map((item, i) => (
            <AccordionItem key={item.q} title={item.q} defaultOpen={i === 0}>
              {item.a}
            </AccordionItem>
          ))}
        </div>
      </section>
    </div>
  );
}
