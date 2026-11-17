/**
 * Laresa Store — Seed Categories & SubCategories (PostgreSQL)
 * Run: npm run migrate && npm run seed:laresa
 */
require('dotenv').config({ path: 'config.env' });
const slugify = require('slugify');
const { getPool } = require('../../db/pool');
const ApiError = require('../../utils/apiError');

const laresaCategories = [
  {
    name: 'Baking Ingredients',
    nameAr: 'خامات الحلويات',
    subcategories: [
      { name: 'Chocolate', nameAr: 'شوكولاتة' },
      { name: 'Cocoa', nameAr: 'كاكاو' },
      { name: 'Chantilly Cream', nameAr: 'كريم شانتيه' },
      { name: 'Gelatin', nameAr: 'جيلاتين' },
      { name: 'Food Colors', nameAr: 'ألوان طعام' },
      { name: 'Flavors', nameAr: 'نكهات' },
      { name: 'Baking Powder', nameAr: 'بيكنج بودر' },
      { name: 'Yeast', nameAr: 'خميرة' },
    ],
  },
  {
    name: 'Nuts',
    nameAr: 'المكسرات',
    subcategories: [
      { name: 'Almonds', nameAr: 'لوز' },
      { name: 'Hazelnuts', nameAr: 'بندق' },
      { name: 'Pistachios', nameAr: 'فستق' },
      { name: 'Walnuts', nameAr: 'عين جمل' },
      { name: 'Mixed Nuts', nameAr: 'مكسرات مشكلة' },
    ],
  },
  {
    name: 'Syrian Products',
    nameAr: 'منتجات سورية',
    subcategories: [
      { name: 'Aleppo Pistachios', nameAr: 'فستق حلبي' },
      { name: 'Qatar', nameAr: 'قطر' },
      { name: 'Arabic Ghee', nameAr: 'سمن عربي' },
      { name: 'Date Paste', nameAr: 'معجون تمر' },
    ],
  },
  {
    name: 'Baking Tools',
    nameAr: 'أدوات الحلواني',
    subcategories: [
      { name: 'Cake Pans', nameAr: 'قوالب كيك' },
      { name: 'Whisks', nameAr: 'مضارب' },
      { name: 'Kitchen Scale', nameAr: 'ميزان مطبخ' },
      { name: 'Baking Trays', nameAr: 'صواني' },
      { name: 'Spatulas', nameAr: 'سباتولا' },
      { name: 'Silicone Molds', nameAr: 'قوالب سيليكون' },
    ],
  },
  {
    name: 'Cake Decoration',
    nameAr: 'تزيين الكيك',
    subcategories: [
      { name: 'Sprinkles', nameAr: 'سبرينكلز' },
      { name: 'Sugar Paste', nameAr: 'عجينة السكر' },
      { name: 'Shaping Tools', nameAr: 'أدوات تشكيل' },
      { name: 'Cake Printing', nameAr: 'طباعة كيك' },
    ],
  },
  {
    name: 'Packaging',
    nameAr: 'التغليف',
    subcategories: [
      { name: 'Cake Boxes', nameAr: 'علب كيك' },
      { name: 'Sweet Boxes', nameAr: 'علب حلويات' },
      { name: 'Bags', nameAr: 'أكياس' },
      { name: 'Stickers', nameAr: 'استيكرات' },
    ],
  },
  {
    name: 'Ramadan Products',
    nameAr: 'منتجات رمضان',
    subcategories: [
      { name: 'Nuts', nameAr: 'مكسرات' },
      { name: 'Qamar Al-Din', nameAr: 'قمر الدين' },
      { name: 'Dates', nameAr: 'تمر' },
      { name: 'Kunafa & Qatayef Supplies', nameAr: 'مستلزمات الكنافة والقطايف' },
    ],
  },
];

const seedLaresa = async () => {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');

    for (const cat of laresaCategories) {
      const slug = slugify(cat.name, { lower: true });

      // Upsert by lower(name) — safe to run repeatedly, never deletes products
      const { rows } = await client.query(
        `INSERT INTO categories (name, name_ar, slug) VALUES ($1, $2, $3)
         ON CONFLICT (LOWER(name)) DO UPDATE SET name_ar = EXCLUDED.name_ar
         RETURNING id`,
        [cat.name, cat.nameAr, slug]
      );
      const categoryId = rows[0].id;

      for (const sub of cat.subcategories) {
        await client.query(
          `INSERT INTO subcategories (name, name_ar, slug, category_id)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (category_id, LOWER(name)) DO UPDATE SET name_ar = EXCLUDED.name_ar`,
          [sub.name, sub.nameAr, slugify(sub.name, { lower: true }), categoryId]
        );
      }
    }

    await client.query('COMMIT');
    console.log('Laresa categories and subcategories seeded successfully ✔');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await getPool().end();
  }
};

seedLaresa();
