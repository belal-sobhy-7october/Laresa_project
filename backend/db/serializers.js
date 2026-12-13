/**
 * Row serializers — convert snake_case DB rows into the exact API shapes
 * the Mongo version used, so the frontend keeps working unchanged.
 */
const { query } = require('./pool');

const BASE = () => process.env.BASE_URL || `http://localhost:${process.env.PORT || 8000}`;

// Images are stored either as a bare filename (local uploads/ folder) or as a
// full URL (Supabase Storage), or as a site-relative path ("/images/...")
// for catalog photos shipped with the frontend. URLs and paths pass through.
const fileUrl = (folder) => (file) => {
  if (!file) return null;
  if (/^https?:\/\//i.test(file) || file.startsWith('/')) return file;
  return `${BASE()}/${folder}/${file}`;
};
const brandImage = fileUrl('brands');
const categoryImage = fileUrl('categories');
const productCover = fileUrl('products');
const productImages = (files = []) => (files || []).map(fileUrl('products'));

/* ------------------------------ Categories ------------------------------ */
const mapCategory = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    name: row.name,
    nameAr: row.name_ar,
    slug: row.slug,
    image: categoryImage(row.image),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* -------------------------------- Brands -------------------------------- */
const mapBrand = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    image: brandImage(row.image),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* ----------------------------- Subcategories ---------------------------- */
const mapSubCategory = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    name: row.name,
    nameAr: row.name_ar,
    slug: row.slug,
    category: row.category_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* ------------------------------- Products ------------------------------- */
// Attach full category object + subcategory ids (same info Mongo populate gave).
// Accepts serialized products (_id, category as uuid string) or full rows.
const attachProductRelations = async (products) => {
  if (!products.length) return products;

  const ids = products.map((p) => p._id || p.id);
  const { rows: cats } = await query(
    `SELECT DISTINCT c.* FROM categories c
     JOIN products p ON p.category_id = c.id WHERE p.id = ANY($1::uuid[])`,
    [ids]
  );
  const { rows: subs } = await query(
    `SELECT product_id, subcategory_id FROM product_subcategories
     WHERE product_id = ANY($1::uuid[])`,
    [ids]
  );

  const catById = new Map(cats.map((c) => [c.id, c]));
  const subsByProduct = new Map();
  for (const s of subs) {
    if (!subsByProduct.has(s.product_id)) subsByProduct.set(s.product_id, []);
    subsByProduct.get(s.product_id).push(s.subcategory_id);
  }

  return products.map((p) => {
    const pid = p._id || p.id;
    // mapProductFull already provides a populated category object — keep it.
    const category =
      typeof p.category === 'string'
        ? catById.has(p.category)
          ? {
              _id: p.category,
              name: catById.get(p.category).name,
              nameAr: catById.get(p.category).name_ar,
            }
          : { _id: p.category, name: null }
        : p.category;
    return {
      ...p,
      category,
      subcategories: subsByProduct.get(pid) || [],
    };
  });
};

const mapProduct = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    quantity: row.quantity,
    sold: row.sold,
    price: row.price,
    priceAfterDiscount: row.price_after_discount,
    colors: row.colors || [],
    imageCover: productCover(row.image_cover),
    images: productImages(row.images),
    category: row.category_id,
    subcategories: row.subcategories || [],
    brand: row.brand_id,
    ratingsAverage: row.ratings_average ? Number(row.ratings_average) : 0,
    ratingsQuantity: row.ratings_quantity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

const mapProductFull = (row) =>
  row && {
    ...mapProduct(row),
    category: {
      _id: row.category_id,
      name: row.category_name,
      nameAr: row.category_name_ar,
      slug: row.category_slug,
    },
    brand: row.brand_id
      ? { _id: row.brand_id, name: row.brand_name, slug: row.brand_slug }
      : null,
  };

/* -------------------------------- Reviews ------------------------------- */
const mapReview = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    title: row.title,
    ratings: Number(row.ratings),
    user: row.user_id ? { _id: row.user_id, name: row.user_name } : null,
    product: row.product_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* -------------------------------- Users --------------------------------- */
const mapUser = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    email: row.email,
    phone: row.phone,
    profileImg: row.profile_img,
    role: row.role,
    active: row.active,
    passwordChangedAt: row.password_changed_at,
    wishlist: row.wishlist || [],
    addresses: row.addresses || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* --------------------------------- Carts -------------------------------- */
const mapCartItem = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    product: row.product_title
      ? {
          _id: row.product_id,
          title: row.product_title,
          imageCover: productCover(row.product_image),
          price: row.product_price !== null ? Number(row.product_price) : undefined,
        }
      : row.product_id, // product was deleted — fall back to raw id like Mongo
    quantity: row.quantity,
    color: row.color,
    price: Number(row.price),
  };

const mapCart = (row, items) =>
  row && {
    _id: row.id,
    id: row.id,
    user: row.user_id,
    cartItems: (items || []).map(mapCartItem),
    totalCartPrice: Number(row.total_cart_price),
    totalPriceAfterDiscount:
      row.total_price_after_discount === null
        ? undefined
        : Number(row.total_price_after_discount),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* -------------------------------- Orders -------------------------------- */
const mapOrder = (row, items) =>
  row && {
    _id: row.id,
    id: row.id,
    user: row.user_id
      ? {
          _id: row.user_id,
          name: row.user_name,
          profileImg: row.user_profile_img,
          email: row.user_email,
          phone: row.user_phone,
        }
      : row.user_id,
    cartItems: (items || []).map((it) => ({
      _id: it.id,
      id: it.id,
      product: it.product_id
        ? { _id: it.product_id, title: it.product_title, imageCover: productCover(it.product_image) }
        : null,
      quantity: it.quantity,
      color: it.color,
      price: Number(it.price),
    })),
    taxPrice: Number(row.tax_price),
    shippingPrice: Number(row.shipping_price),
    shippingAddress: {
      details: row.shipping_details,
      phone: row.shipping_phone,
      city: row.shipping_city,
      postalCode: row.shipping_postal_code,
    },
    totalOrderPrice: Number(row.total_order_price),
    paymentMethodType: row.payment_method_type,
    isPaid: row.is_paid,
    paidAt: row.paid_at,
    isDelivered: row.is_delivered,
    deliveredAt: row.delivered_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

/* -------------------------------- Coupons ------------------------------- */
const mapCoupon = (row) =>
  row && {
    _id: row.id,
    id: row.id,
    name: row.name,
    expire: row.expire,
    discount: Number(row.discount),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

module.exports = {
  attachProductRelations,
  mapCategory,
  mapBrand,
  mapSubCategory,
  mapProduct,
  mapProductFull,
  mapReview,
  mapUser,
  mapCartItem,
  mapCart,
  mapOrder,
  mapCoupon,
};
