export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_PHONE || '201065132120';
export const PHONE_DISPLAY = '01065132120';
export const PHONE_TEL = '+201065132120';
export const FACEBOOK_GROUP = 'https://www.facebook.com/groups/349734072379544';

export function whatsappLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** Category ids used for editorial sections (seeded catalog). Fallback: matched by slug. */
export const FEATURED_CATEGORY_SLUGS = {
  syrian: 'syrian-products',
  ramadan: 'ramadan-products',
};
