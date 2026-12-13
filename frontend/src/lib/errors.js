/**
 * Turn an API error into a short, human message in the current language.
 * The backend speaks English; known messages are mapped to translations.
 */
const KNOWN = [
  [/incorrect email or password/i, 'errors.badLogin'],
  [/already (registered|in user)/i, 'errors.emailTaken'],
  [/e-?mail already/i, 'errors.emailTaken'],
  [/deactivated/i, 'errors.deactivated'],
  [/no user with (that )?email/i, 'errors.noSuchEmail'],
  [/reset code invalid|expired/i, 'errors.badCode'],
  [/reset code not verified/i, 'errors.codeNotVerified'],
  [/error in sending email/i, 'errors.emailFailed'],
  [/coupon is invalid/i, 'errors.badCoupon'],
  [/insufficient stock/i, 'errors.noStock'],
  [/cart is empty/i, 'errors.emptyCart'],
  [/incorrect current password/i, 'errors.badCurrentPassword'],
  [/password confirmation incorrect/i, 'errors.passwordMismatch'],
  [/at least 6 characters/i, 'errors.passwordShort'],
  [/too short user name/i, 'errors.nameShort'],
  [/invalid phone/i, 'errors.badPhone'],
  [/invalid email/i, 'errors.badEmail'],
  [/already created a review/i, 'errors.alreadyReviewed'],
  [/too many requests/i, 'errors.rateLimited'],
];

export function apiMessage(err, t, fallbackKey = 'errors.generic') {
  if (!err?.response) return t(err?.code === 'ERR_NETWORK' || err?.message === 'Network Error' ? 'errors.network' : fallbackKey);
  const data = err.response.data || {};
  const raw = data.message || data.errors?.[0]?.msg || (typeof data === 'string' ? data : '');
  if (err.response.status === 429) return t('errors.rateLimited');
  for (const [re, key] of KNOWN) if (re.test(raw)) return t(key);
  return t(fallbackKey);
}

/** Field-level errors from express-validator: { email: 'msg', ... } (translated). */
export function fieldErrors(err, t) {
  const list = err?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  const out = {};
  for (const e of list) {
    const key = e.path || e.param;
    if (!key || out[key]) continue;
    let msg = t('errors.invalidField');
    for (const [re, k] of KNOWN) if (re.test(e.msg || '')) { msg = t(k); break; }
    out[key] = msg;
  }
  return out;
}
