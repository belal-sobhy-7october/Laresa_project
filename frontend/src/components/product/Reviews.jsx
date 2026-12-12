import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquareQuote } from 'lucide-react';
import Stars, { StarInput } from '../ui/Stars';
import Spinner from '../ui/Spinner';
import { FormAlert } from '../ui/Field';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { endpoints } from '../../api/axios';
import { apiMessage } from '../../lib/errors';
import { formatDate } from '../../lib/format';
import useRequest from '../../hooks/useRequest';

const EMPTY = [];

function ReviewForm({ productId, onPosted }) {
  const { t } = useLanguage();
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError(t('product.ratingRequired'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await endpoints.products.addReview(productId, { ratings: rating, ...(text.trim() ? { title: text.trim().slice(0, 200) } : {}) });
      toast.show(t('product.reviewThanks'));
      setRating(0);
      setText('');
      onPosted?.();
    } catch (err) {
      setError(apiMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-[24px] border border-line bg-white p-6 md:p-7">
      <h3 className="text-lg">{t('product.writeReview')}</h3>
      <div className="mt-4">
        <p className="field-label">{t('product.yourRating')}</p>
        <StarInput value={rating} onChange={(v) => { setRating(v); setError(''); }} label={t('product.yourRating')} />
      </div>
      <label className="mt-4 block">
        <span className="field-label">{t('product.reviewLabel')}</span>
        <textarea
          rows={3}
          maxLength={200}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('product.reviewPlaceholder')}
          className="field resize-none"
        />
        <span className="num mt-1 block text-end text-xs text-ink-300">{text.length}/200</span>
      </label>
      {error && <div className="mt-3"><FormAlert>{error}</FormAlert></div>}
      <button type="submit" disabled={busy} className="btn btn-md btn-primary mt-4 w-full sm:w-auto">
        {busy ? <Spinner className="h-4 w-4" /> : t('product.submitReview')}
      </button>
    </form>
  );
}

export default function Reviews({ product, onChanged }) {
  const { t, locale } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const req = useRequest(`reviews:${product._id}`, () =>
    endpoints.products
      .reviews(product._id)
      .then((res) => (res.data.data || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
  );
  const items = req.data || EMPTY;
  const loading = req.loading;
  const load = () => req.reload({ silent: true });

  const avg = items.length ? items.reduce((s, r) => s + Number(r.ratings || 0), 0) / items.length : Number(product.ratingsAverage) || 0;
  const dist = useMemo(() => {
    const d = [0, 0, 0, 0, 0];
    items.forEach((r) => {
      const v = Math.min(5, Math.max(1, Math.round(Number(r.ratings) || 0)));
      d[v - 1] += 1;
    });
    return d;
  }, [items]);
  const mine = user && items.some((r) => (r.user?._id || r.user) === user._id);
  const canReview = user && user.role === 'user' && !mine;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
      <div className="space-y-6">
        <div className="rounded-[24px] bg-cream-200/70 p-6 md:p-7">
          <p className="text-sm text-ink-500">{t('product.reviewsSummary')}</p>
          <div className="mt-2 flex items-end gap-3">
            <span className="num font-display text-5xl font-medium leading-none">{avg ? avg.toFixed(1) : '—'}</span>
            <div className="pb-1">
              <Stars value={avg} size="h-4 w-4" />
              <p className="num mt-1 text-xs text-ink-400">{t('product.basedOn', { n: items.length })}</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2" aria-hidden={!items.length}>
            {[5, 4, 3, 2, 1].map((v) => {
              const n = dist[v - 1];
              const pct = items.length ? Math.round((n / items.length) * 100) : 0;
              return (
                <li key={v} className="flex items-center gap-3 text-xs text-ink-500">
                  <span className="num w-3">{v}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <span className="block h-full rounded-full bg-gold-400" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="num w-6 text-end">{n}</span>
                </li>
              );
            })}
          </ul>
        </div>
        {canReview ? (
          <ReviewForm
            productId={product._id}
            onPosted={() => {
              load();
              onChanged?.();
            }}
          />
        ) : !user ? (
          <Link to="/login" state={{ from: location }} className="btn btn-md btn-outline w-full">
            {t('product.loginToReview')}
          </Link>
        ) : null}
      </div>

      <div>
        {loading ? (
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div key={i} className="skeleton h-28 rounded-[22px]" />
            ))}
          </div>
        ) : items.length ? (
          <ul className="divide-y divide-line">
            {items.map((r) => (
              <li key={r._id} className="py-6 first:pt-0">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink font-display text-sm text-gold-200">
                    {(r.user?.name || '؟').trim()[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{r.user?.name || t('product.customer')}</p>
                    <p className="num text-xs text-ink-400">{formatDate(r.createdAt, locale)}</p>
                  </div>
                  <Stars value={r.ratings} />
                </div>
                {r.title ? <p className="mt-3 text-pretty text-[15px] leading-7 text-ink-600">{r.title}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-line-strong px-6 py-14 text-center">
            <MessageSquareQuote className="h-9 w-9 text-gold-500" strokeWidth={1.4} aria-hidden="true" />
            <p className="mt-4 max-w-xs text-[15px] leading-7 text-ink-500">{t('product.noReviews')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
