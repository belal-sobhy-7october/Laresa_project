# Laresa — Google Stitch UI/UX Handoff Brief

## 1. Purpose

Design the Laresa storefront UI/UX in Google Stitch using **only the real product catalog** in
`products.json` / `products.md`. This is an Arabic-first (RTL), bakery-supplies e-commerce store.

**Hard rule:** do not invent products, prices, discounts, reviews, brands, or customers.
Everything visual must map to a real backend field. The only invented content allowed is
**imagery** (see section 5), which the backend does not currently provide.

## 2. Real data inventory (verified from API on 2026-11-19)

| Entity | Count | Notes |
|---|---:|---|
| Products | 33 | All have real Arabic titles, descriptions, prices, stock |
| Categories | 7 | خامات الحلويات، المكسرات، منتجات سورية، أدوات الحلواني، تزيين الكيك، التغليف، منتجات رمضان |
| Subcategories | 35 | Mapped to categories in `products.json` |
| Brands | 0 | Backend returns `brand: null` for every product — do **not** show a brand badge |
| Products with images | 0 | `imageCover: null`, `images: []` for all 33 products |
| Categories with images | 0 | `image: null` for all 7 categories |

Real ratings exist on only 5 products (`ratingsQuantity: 1`, `ratingsAverage: 3`).
Everywhere else show **no rating**, not "0 stars" and not fake stars.

## 3. Exact API data contract (preserve these shapes)

```
GET /api/v1/products?limit=200
→ { results, paginationResult: { currentPage, limit, numberOfPages }, data: [ ... ] }

GET /api/v1/products/:id
→ { data: {
    _id, id, slug, title, description,
    price (string), priceAfterDiscount (null),
    quantity, sold, colors: [],
    imageCover (null), images: [],
    category: { _id, name, nameAr, slug },
    subcategories: [ uuid, ... ],
    brand: null,
    ratingsAverage, ratingsQuantity, createdAt, updatedAt
  } }

GET /api/v1/categories?limit=50  → { data: [ { _id, name, nameAr, slug, image:null } ] }
GET /api/v1/subcategories?limit=200 → { data: [ { _id, name, nameAr, category, image:null } ] }
Cart → { cartItems: [ { product, quantity, price } ] }
```

- Identifier field is `_id` (Mongo-shaped UUID strings). Keep it.
- Never rename `data`, `cartItems`, or `paginationResult` in the design spec.
- Currency: no currency symbol is stored in the backend; the live frontend renders `ج.م`
  (Egyptian pound) as a display suffix. Reuse that suffix, do not invent a different currency.

## 4. Screens to design

1. **Home** — header (RTL), hero banner, category pills/tiles, featured products grid, footer.
2. **Products / listing** — sidebar or drawer filters: category, subcategory, price range,
   sort; search box; grid; pagination; empty state; loading skeleton.
3. **Category detail** — category header + subcategory chips + filtered product grid.
4. **Product detail** — gallery area, title, price, stock badge, quantity stepper,
   add-to-cart + wishlist, description tab, reviews tab (empty state), related products.
5. **Cart** — line items with qty controls, coupon input, summary, empty state.
6. **Checkout** — address form, order summary, confirmation states.
7. **Login / Signup** — RTL forms, inline validation.
8. **Profile / Addresses / Wishlist** — real user avatar, saved addresses, wishlist grid.
9. **Admin** — product/category/order tables (same tokens, denser layout).
10. **Responsive** — mobile (360–390), tablet (768), desktop (1280+); bottom nav on mobile.

## 5. Imagery plan — the key request

Because the backend has **zero product/category images**, Stitch should generate them.
Use one consistent visual system across all 33 products:

- **Style:** photorealistic studio e-commerce photography, warm neutral cream/beige background,
  soft shadow from left, no text overlay baked into the photo, centered single product,
  square 1:1 crop for cards and 4:5 for detail hero.
- **Per product:** 1 cover image + 3 gallery angles (packaging front, opened/contents, lifestyle use).
  Use the exact product title and subcategory from `products.md` as the generation subject.
- **Per category:** 1 wide banner (16:9) using the category name and subcategory motifs.
- **Hero:** warm bakery-worktable scene with cocoa, pistachio, dates and baking tools;
  leave the left/right third empty for Arabic headline text.
- **User avatar:** neutral illustrated avatar (gender-neutral, no real person), used only as
  a fallback when `user.profileImg` is absent. Real user photos come from the backend at
  `${API_ORIGIN}/uploads/users/<filename>` — the design must show that slot, not a hardcoded face.
- **Fallback state:** every image slot needs a graceful neutral placeholder (bag/package icon)
  for 404/missing images. Never show broken-image icons.

Local fallback SVG assets already exist in the frontend and can be reused as design references:
`frontend/public/images/logo-mark.svg`, `default-avatar.svg`, `hero-desserts.svg`,
`product-fallback.svg`.

### Image subjects by category (33 products — see `products.md` for exact titles/IDs)

| Category | Product subjects for image generation |
|---|---|
| خامات الحلويات (7) | كاكاو خام، بيكنج بودر، شوكولاتة باللبن، كريم شانتيه، جيلاتين، ألوان طعام، نكهة فانيليا، شوكولاتة داكنة |
| المكسرات (5) | لوز، بندق، فستق عين جمل، عين جمل، مكسرات مشكلة |
| منتجات سورية (4) | فستق حلبي مقشر، قطر بيتي، سمن عربي، معجون تمر |
| أدوات الحلواني (5) | قالب سبرنج فورم، مضرب كهربائي، ميزان رقمي، صينية تيفل، سباتولا سيليكون، قالب سيليكون روز |
| تزيين الكيك (3) | سبرينكلز، فوندانت، طقم أدوات تشكيل |
| التغليف (4) | علب كيك، علب حلويات، أكياس شفافة، استيكرات شكر |
| منتجات رمضان (3) | قمر الدين، تمر سيوي، طقم كنافة وقطايف |

> Counts above are the product rows per category in the catalog (some categories have 6–7 rows);
> always use `products.json` as the source of truth when generating the final set.

## 6. Design tokens (from the live frontend Tailwind config)

- Brand: `cream #faf8f5`, `sand #e8e0d5`, `warm #c4a77d`, `brown #8b6914`,
  `cocoa #5c4033`, `gold #b8860b`, `mint #9cb4a0`.
- Surface: `#fdf9f3`; primary text `#1c1c18`; secondary `#514440`; outline `#84746f`.
- Fonts: **Cairo** (body/Arabic UI), **Playfair Display** (display/headings),
  **DM Sans** (latin/UI fallback).
- Radii: cards `12–16px`, pills `9999px`. Shadows: soft `0 4px 20px rgba(92,64,51,.08)`,
  card `0 2px 12px rgba(92,64,51,.06)`.
- Direction: `dir="rtl"`, `lang="ar"`. Prices and quantities use Latin numerals.
- Language toggle AR/EN must flip direction and reuse the same layout.

## 7. Interaction & state requirements

- Header: working search (navigates to products with `?search=`), category nav, language switch,
  cart badge, wishlist, account menu.
- Product card: one click target for the card, separate add-to-cart button (never nested buttons).
- Listing: category + subcategory + sort + search + pagination must be represented.
- Product detail: qty stepper bounded by stock, active thumbnail state, tabbed description/reviews,
  WhatsApp contact link, coupon field on cart.
- Every async action: loading → success/error toast. Empty cart, empty wishlist, no results,
  no reviews, and image-404 states must all be designed.
- Accessibility: focus rings, keyboard tabs, `aria-label` on icon buttons, readable contrast.

## 8. Deliverables expected from Stitch

- Desktop + mobile screens for the 10 flows in section 4.
- A single consistent product-card component reused in home, listing, category, wishlist, related.
- Image set covering all 33 products + 7 category banners + 1 hero + avatar/fallback states.
- Exportable design tokens matching section 6.
