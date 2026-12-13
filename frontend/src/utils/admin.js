/** Shared helpers for the admin pages. */

const AR_MESSAGES = {
  'Too short Brand name': 'اسم البراند قصير جداً',
  'Too long Brand name': 'اسم البراند طويل جداً',
  'Brand required': 'اسم البراند مطلوب',
  'Too short Subcategory name': 'اسم التصنيف الفرعي قصير جداً',
  'Too long Subcategory name': 'اسم التصنيف الفرعي طويل جداً',
  'SubCategory required': 'اسم التصنيف الفرعي مطلوب',
  'subCategory must be belong to category': 'اختر التصنيف الرئيسي',
  'Too short User name': 'الاسم قصير جداً',
  'User required': 'الاسم مطلوب',
  'Email required': 'البريد الإلكتروني مطلوب',
  'Invalid email address': 'البريد الإلكتروني غير صحيح',
  'E-mail already in user': 'البريد الإلكتروني مستخدم بالفعل',
  'Password required': 'كلمة المرور مطلوبة',
  'Password must be at least 6 characters': 'كلمة المرور 6 أحرف على الأقل',
  'Password confirmation required': 'تأكيد كلمة المرور مطلوب',
  'Password Confirmation incorrect': 'تأكيد كلمة المرور غير مطابق',
  'Invalid phone number only accepted Egy and SA Phone numbers': 'رقم الهاتف غير صحيح (مصري أو سعودي فقط)',
};

export function apiErrorMessage(err, fallback = 'حدث خطأ. جرّب مرة أخرى.') {
  if (!err?.response) return 'تعذّر الاتصال بالسيرفر. تأكد إن الباك إند شغال.';
  const data = err.response.data;
  if (data?.errors?.length) {
    return data.errors.map((e) => AR_MESSAGES[e.msg] || e.msg || e.message).join('؛ ');
  }
  const msg = data?.message || data?.error?.message;
  if (msg) {
    if (/duplicate/i.test(msg)) return 'الاسم ده مستخدم قبل كده.';
    return AR_MESSAGES[msg] || msg;
  }
  return fallback;
}

export function formatPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م`;
}

export function formatDate(value, withTime = false) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ar-EG-u-nu-latn', withTime
    ? { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { year: 'numeric', month: 'short', day: 'numeric' });
}

export const shortId = (id) => (id ? String(id).slice(0, 8) : '—');

export const inputClass = 'w-full rounded-lg border border-laresa-sand px-3 py-2 focus:outline-none focus:ring-2 focus:ring-laresa-warm';
export const primaryBtn = 'px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-laresa-warm';
export const cardClass = 'rounded-xl bg-white border border-laresa-sand shadow-card';

/** The API caps `limit` at 100, so walk every page for small admin lists. */
export async function fetchAllPages(listFn, params = {}) {
  const first = await listFn({ ...params, page: 1, limit: 100 });
  const pages = first.data.paginationResult?.numberOfPages || 1;
  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) => listFn({ ...params, page: i + 2, limit: 100 }))
  );
  return [first, ...rest].flatMap((res) => res.data.data || []);
}
