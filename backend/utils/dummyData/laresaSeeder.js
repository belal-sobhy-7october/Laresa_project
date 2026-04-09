/**
 * Laresa Store - Seed Categories & SubCategories
 * Run: npm run seed:laresa (from project root)
 */
require('colors');
const dotenv = require('dotenv');
const slugify = require('slugify');
const Category = require('../../models/categoryModel');
const SubCategory = require('../../models/subCategoryModel');
const dbConnection = require('../../config/database');

dotenv.config({ path: '../../config.env' });

dbConnection();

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
  try {
    await SubCategory.deleteMany({});
    await Category.deleteMany({});

    for (const cat of laresaCategories) {
      const { subcategories, ...categoryData } = cat;
      const slug = slugify(categoryData.name, { lower: true });
      const category = await Category.create({
        name: categoryData.name,
        nameAr: categoryData.nameAr,
        slug,
      });

      for (const sub of subcategories) {
        await SubCategory.create({
          name: sub.name,
          nameAr: sub.nameAr,
          slug: slugify(sub.name, { lower: true }),
          category: category._id,
        });
      }
    }

    console.log('Laresa categories and subcategories seeded successfully.'.green.inverse);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:'.red.inverse, error.message);
    process.exit(1);
  }
};

seedLaresa();
