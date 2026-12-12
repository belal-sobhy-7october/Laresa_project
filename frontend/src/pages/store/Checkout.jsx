import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Plus, Banknote, ShieldCheck, Check, ChevronDown, ShoppingBag, Lock, ArrowRight } from 'lucide-react';
import Field, { FormAlert } from '../../components/ui/Field';
import Img from '../../components/ui/Img';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import usePageTitle from '../../hooks/usePageTitle';
import { endpoints } from '../../api/axios';
import { apiMessage } from '../../lib/errors';
import { formatMoney } from '../../lib/format';

const PHONE_RE = /^\+?\d{10,15}$/;
const cleanPhone = (v) => String(v || '').replace(/[\s-]/g, '');

function Steps() {
  const { t } = useLanguage();
  const steps = [t('cart.title'), t('checkout.stepDetails'), t('checkout.stepDone')];
  return (
    <ol className="flex items-center gap-2 text-xs sm:gap-3 sm:text-sm" aria-label={t('checkout.title')}>
      {steps.map((label, i) => {
        const done = i === 0;
        const current = i === 1;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3">
            {i > 0 && <span className={`h-px w-6 sm:w-10 ${done || current ? 'bg-ink' : 'bg-line-strong'}`} aria-hidden="true" />}
            <span className={`inline-flex items-center gap-2 ${current ? 'font-medium text-ink' : done ? 'text-ink-600' : 'text-ink-300'}`} aria-current={current ? 'step' : undefined}>
              <span
                className={`num inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                  done ? 'bg-ink text-cream-50' : current ? 'bg-gold-500 text-white' : 'border border-line-strong'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
              </span>
              {done ? <Link to="/cart" className="hover:underline">{label}</Link> : label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Section({ n, title, children, aside }) {
  return (
    <section className="rounded-[28px] border border-line bg-white p-5 shadow-hairline sm:p-7">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-lg md:text-xl">
          <span className="num inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink font-body text-sm text-gold-200">{n}</span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function AddressCard({ address, selected, onSelect }) {
  const { t } = useLanguage();
  return (
    <label
      className={`relative flex cursor-pointer gap-4 rounded-[20px] border p-4 transition-all sm:p-5 ${
        selected ? 'border-ink bg-cream-50 shadow-soft ring-1 ring-ink' : 'border-line hover:border-ink-300'
      }`}
    >
      <input type="radio" name="address" className="sr-only" checked={selected} onChange={onSelect} />
      <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-ink' : 'border-line-strong'}`} aria-hidden="true">
        <span className={`h-2.5 w-2.5 rounded-full bg-ink transition-transform ${selected ? 'scale-100' : 'scale-0'}`} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-medium">
          <MapPin className="h-4 w-4 text-gold-600" aria-hidden="true" />
          {address.alias || t('addresses.defaultAlias')}
        </span>
        <span className="mt-1.5 block text-sm leading-6 text-ink-500">
          {[address.details, address.city].filter(Boolean).join('، ')}
        </span>
        {address.phone && <span className="num mt-1 block text-sm text-ink-400" dir="ltr">{address.phone}</span>}
      </span>
    </label>
  );
}

function SummaryItems({ items }) {
  const { locale } = useLanguage();
  return (
    <ul className="divide-y divide-line-soft">
      {items.map((it) => (
        <li key={it.key} className="flex items-center gap-4 py-3.5">
          <span className="relative shrink-0">
            <Img src={it.image} alt="" className="h-16 w-16 rounded-2xl" />
            <span className="num absolute -end-1.5 -top-1.5 inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-semibold text-cream-50 ring-2 ring-white">
              {it.quantity}
            </span>
          </span>
          <span className="line-clamp-2 flex-1 text-sm leading-6">{it.title}</span>
          <span className="num shrink-0 text-sm font-medium">{formatMoney(it.price * it.quantity, locale)}</span>
        </li>
      ))}
    </ul>
  );
}

function Totals() {
  const { t, locale } = useLanguage();
  const { subtotal, discount, total } = useCart();
  return (
    <dl className="space-y-3 text-[15px]">
      <div className="flex justify-between text-ink-500">
        <dt>{t('cart.subtotal')}</dt>
        <dd className="num text-ink">{formatMoney(subtotal, locale)}</dd>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-pistachio-600">
          <dt>{t('cart.discount')}</dt>
          <dd className="num">−{formatMoney(discount, locale)}</dd>
        </div>
      )}
      <div className="flex justify-between text-ink-500">
        <dt>{t('cart.shipping')}</dt>
        <dd className="text-sm text-ink-400">{t('cart.shippingLater')}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <dt className="font-medium">{t('cart.total')}</dt>
        <dd className="num font-display text-2xl font-medium">{formatMoney(total, locale)}</dd>
      </div>
    </dl>
  );
}

export default function Checkout() {
  const { t, locale } = useLanguage();
  usePageTitle(t('checkout.title'));
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, cartId, total, loading: cartLoading, fetchCart } = useCart();
  const [addresses, setAddresses] = useState(null);
  const [selected, setSelected] = useState('new');
  const [form, setForm] = useState({ alias: '', details: '', city: '', phone: user?.phone || '', postalCode: '' });
  const [errors, setErrors] = useState({});
  const [save, setSave] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [formError, setFormError] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    let active = true;
    endpoints.addresses
      .list()
      .then((res) => {
        if (!active) return;
        const list = res.data.data || [];
        setAddresses(list);
        if (list.length) setSelected(list[list.length - 1]._id);
      })
      .catch(() => active && setAddresses([]));
    return () => {
      active = false;
    };
  }, []);

  const unavailable = useMemo(() => items.filter((i) => !i.available), [items]);
  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.details.trim().length < 5) next.details = t('validation.required');
    if (!form.city.trim()) next.city = t('validation.required');
    if (!PHONE_RE.test(cleanPhone(form.phone))) next.phone = t('validation.phone');
    setErrors(next);
    return !Object.keys(next).length;
  };

  const placeOrder = async (e) => {
    e?.preventDefault();
    setFormError('');
    if (!cartId || !items.length) return;
    let shippingAddress;
    if (selected === 'new') {
      if (!validate()) {
        document.getElementById('address-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      shippingAddress = {
        alias: form.alias.trim() || t('addresses.defaultAlias'),
        details: form.details.trim(),
        city: form.city.trim(),
        phone: cleanPhone(form.phone),
        postalCode: form.postalCode.trim(),
      };
    } else {
      const a = addresses.find((x) => x._id === selected);
      shippingAddress = { alias: a.alias, details: a.details, city: a.city, phone: a.phone, postalCode: a.postalCode || '' };
    }

    setPlacing(true);
    try {
      if (selected === 'new' && save) {
        endpoints.addresses.add(shippingAddress).catch(() => {});
      }
      const { data } = await endpoints.orders.create(cartId, { shippingAddress });
      await fetchCart();
      navigate(`/account/orders/${data.data._id}?placed=1`, { replace: true });
    } catch (err) {
      setFormError(apiMessage(err, t));
      setPlacing(false);
      fetchCart();
    }
  };

  if (cartLoading && !items.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gold-500">
        <Spinner className="h-8 w-8" label={t('common.loading')} />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="shell py-12">
        <EmptyState icon={ShoppingBag} title={t('cart.emptyTitle')} body={t('cart.emptyBody')}>
          <Link to="/products" className="btn btn-md btn-primary">
            {t('cart.startShopping')}
          </Link>
        </EmptyState>
      </div>
    );
  }

  const newForm = (
    <div id="address-form" className="grid gap-4 sm:grid-cols-2">
      <Field label={t('checkout.details')} placeholder={t('checkout.detailsPlaceholder')} value={form.details} onChange={set('details')} error={errors.details} className="sm:col-span-2" autoComplete="street-address" textarea rows={2} />
      <Field label={t('checkout.city')} value={form.city} onChange={set('city')} error={errors.city} autoComplete="address-level1" />
      <Field label={t('checkout.phone')} placeholder={t('checkout.phonePlaceholder')} value={form.phone} onChange={set('phone')} error={errors.phone} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" inputClassName="num text-start" />
      <Field label={`${t('checkout.alias')} (${t('common.optional')})`} placeholder={t('checkout.aliasPlaceholder')} value={form.alias} onChange={set('alias')} />
      <Field label={`${t('checkout.postalCode')} (${t('common.optional')})`} value={form.postalCode} onChange={set('postalCode')} inputMode="numeric" autoComplete="postal-code" dir="ltr" inputClassName="num text-start" />
      <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-600 sm:col-span-2">
        <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-5 w-5 rounded-md border-line-strong text-ink accent-ink focus:ring-gold" />
        {t('checkout.saveAddress')}
      </label>
    </div>
  );

  return (
    <div className="pb-32 lg:pb-20">
      <div className="border-b border-line-soft bg-cream-50">
        <div className="shell flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="flex items-center gap-2 text-2xl md:text-[28px]">
            {t('checkout.title')}
            <Lock className="h-4 w-4 text-pistachio-500" aria-label={t('checkout.secure')} />
          </h1>
          <Steps />
        </div>
      </div>

      {/* Mobile order summary toggle */}
      <div className="border-b border-line-soft bg-cream-200/60 lg:hidden">
        <button type="button" onClick={() => setSummaryOpen((v) => !v)} aria-expanded={summaryOpen} className="shell flex w-full items-center justify-between py-4 text-sm">
          <span className="inline-flex items-center gap-2 text-ink-600">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {summaryOpen ? t('checkout.hideSummary') : t('checkout.showSummary')}
            <ChevronDown className={`h-4 w-4 transition-transform ${summaryOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </span>
          <span className="num font-display text-lg font-medium">{formatMoney(total, locale)}</span>
        </button>
        <div className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${summaryOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
          <div className="overflow-hidden">
            <div className="shell pb-5">
              <SummaryItems items={items} />
              <div className="mt-3 border-t border-line pt-4">
                <Totals />
              </div>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={placeOrder} noValidate className="shell mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
        <div className="space-y-6">
          <Section
            n="1"
            title={t('checkout.stepAddress')}
            aside={user?.email ? <span className="hidden truncate text-xs text-ink-400 sm:inline">{user.email}</span> : null}
          >
            {addresses === null ? (
              <div className="space-y-3">
                <div className="skeleton h-24 rounded-[20px]" />
              </div>
            ) : addresses.length ? (
              <div className="space-y-3" role="radiogroup" aria-label={t('checkout.savedAddresses')}>
                {addresses.map((a) => (
                  <AddressCard key={a._id} address={a} selected={selected === a._id} onSelect={() => setSelected(a._id)} />
                ))}
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-[20px] border border-dashed p-4 transition-all sm:p-5 ${
                    selected === 'new' ? 'border-ink bg-cream-50 ring-1 ring-ink' : 'border-line-strong hover:border-ink-300'
                  }`}
                >
                  <input type="radio" name="address" className="sr-only" checked={selected === 'new'} onChange={() => setSelected('new')} />
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cream-200 text-ink">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{t('checkout.useNewAddress')}</span>
                </label>
                {selected === 'new' && <div className="animate-fade-in pt-3">{newForm}</div>}
              </div>
            ) : (
              newForm
            )}
          </Section>

          <Section n="2" title={t('checkout.stepPayment')}>
            <div className="flex items-start gap-4 rounded-[20px] border border-ink bg-cream-50 p-4 ring-1 ring-ink sm:p-5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-ink" />
              </span>
              <div className="flex-1">
                <p className="flex items-center gap-2 font-medium">
                  <Banknote className="h-5 w-5 text-pistachio-600" aria-hidden="true" />
                  {t('checkout.cod')}
                </p>
                <p className="mt-1 text-sm leading-6 text-ink-500">{t('checkout.codBody')}</p>
              </div>
            </div>
          </Section>

          <Section n="3" title={t('checkout.stepReview')} aside={<Link to="/cart" className="text-sm text-ink-500 underline-offset-4 hover:text-ink hover:underline">{t('checkout.editCart')}</Link>}>
            <SummaryItems items={items} />
          </Section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-[104px] rounded-[28px] border border-line bg-white p-7 shadow-soft">
            <h2 className="text-lg">{t('cart.summary')}</h2>
            <div className="mt-5">
              <Totals />
            </div>
            {unavailable.length > 0 && <div className="mt-5"><FormAlert>{t('checkout.unavailable')}</FormAlert></div>}
            {formError && <div className="mt-5"><FormAlert>{formError}</FormAlert></div>}
            <button type="submit" disabled={placing} className="btn btn-lg btn-primary mt-6 w-full">
              {placing ? (
                <>
                  <Spinner className="h-5 w-5" />
                  {t('checkout.placing')}
                </>
              ) : (
                <>
                  {t('checkout.placeOrder')}
                  <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
                </>
              )}
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-ink-400">{t('checkout.agree')}</p>
            <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-5 text-xs text-ink-500">
              <ShieldCheck className="h-4 w-4 text-pistachio-500" aria-hidden="true" />
              {t('checkout.secureNote')}
            </div>
          </div>
        </aside>

        {/* Mobile sticky place-order bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line-soft bg-cream-50/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 shadow-[0_-12px_30px_-18px_rgba(30,21,16,0.35)] backdrop-blur-xl lg:hidden">
          {formError && <div className="mb-3"><FormAlert>{formError}</FormAlert></div>}
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="text-xs text-ink-400">{t('cart.total')}</p>
              <p className="num font-display text-lg font-medium">{formatMoney(total, locale)}</p>
            </div>
            <button type="submit" disabled={placing} className="btn btn-md btn-primary min-w-[10rem]">
              {placing ? <Spinner className="h-4 w-4" /> : t('checkout.placeOrder')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
