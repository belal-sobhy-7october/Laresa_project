/**
 * Seed Laresa products (PostgreSQL) — upserts demo products into the
 * Laresa categories. Run AFTER `npm run seed:laresa`.
 * Run: npm run seed:products
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../config.env') });
const slugify = require('slugify');
const { getPool } = require('../../db/pool');

const products = [
  // خامات الحلويات — Baking Ingredients
  { title: 'شوكولاتة هولندية داكنة للتحضير', category: 'Baking Ingredients', sub: 'Chocolate', price: 85, quantity: 40, description: 'شوكولاتة هولندية داكنة عالية الجودة مناسبة لتحضير الحلويات والتغطية والجانوز، تذوب بسهولة ولا تتجمد بالتلاجة.' },
  { title: 'شوكولاتة باللبن للتحضير 1 كيلو', category: 'Baking Ingredients', sub: 'Chocolate', price: 95, quantity: 35, description: 'شوكولاتة باللبن ممتازة لتحضير الحلويات والكريمات، طعم غني وقوام ناعم، عبوة اقتصادية 1 كيلو للاستخدام المنزلي والمحلات.' },
  { title: 'كاكاو خام فاخر 250 جرام', category: 'Baking Ingredients', sub: 'Cocoa', price: 60, quantity: 50, description: 'بودرة كاكاو خام بنسبة زبدة عالية، لون داكن ونكهة مركزة، مثالية للكيك والبراوني والكوكيز.' },
  { title: 'كريم شانتيه مسحوق 1 كيلو', category: 'Baking Ingredients', sub: 'Chantilly Cream', price: 120, quantity: 30, description: 'مسحوق كريم شانتيه فرنسي يخفق مع ماء أو لبن، ثبات عالي ولمعة مميزة على الكيك، عبوة 1 كيلو.' },
  { title: 'جيلاتين أورنج بودرة 100 جرام', category: 'Baking Ingredients', sub: 'Gelatin', price: 35, quantity: 60, description: 'جيلاتين بودرة عالي الجودة للتحضيرات والموس والمشكلات الباردة، يذوب بسهولة بدون رائحة.' },
  { title: 'ألوان طعام جل - 12 لون', category: 'Baking Ingredients', sub: 'Food Colors', price: 150, quantity: 25, description: 'طقم ألوان طعام جل مركزة آمنة للأكل، 12 لون أساسي، قطرات قليلة تكفي لصبغ العجائن والكريمات.' },
  { title: 'نكهة فانيليا طبيعية 100 مل', category: 'Baking Ingredients', sub: 'Flavors', price: 70, quantity: 45, description: 'خلاصة فانيليا طبيعية عالية التركيز، تعطي نكهة فانيليا غنية للكيك والكريمات والبسكوت.' },
  { title: 'بيكنج بودر بدون ألومنيوم 500 جرام', category: 'Baking Ingredients', sub: 'Baking Powder', price: 30, quantity: 70, description: 'بيكنج بودر بدون ألومنيوم، رفع ممتاز للكيك دون طعم معدني، عبوة 500 جرام.' },

  // المكسرات — Nuts
  { title: 'لوز ني مصري سوبريم 1 كيلو', category: 'Nuts', sub: 'Almonds', price: 380, quantity: 20, description: 'لوز ني مصري سوبريم حبات كاملة، طازج ومقرمش، مناسب للأكل المباشر والحلويات.' },
  { title: 'بندق تركي محمص 500 جرام', category: 'Nuts', sub: 'Hazelnuts', price: 290, quantity: 25, description: 'بندق تركي محمص بقشرة مزدوجة، نكهة قوية مناسبة للنوتيلا والشوكولاتة والحلويات.' },
  { title: 'فستق عين جمل حلبي 1 كيلو', category: 'Nuts', sub: 'Pistachios', price: 560, quantity: 15, description: 'فستق حلبي أخضر فاخر، محمص ومملح قليلاً، الأفضل للحلويات الشرقية والبقلاوة.' },
  { title: 'عين جمل نصف حبة 1 كيلو', category: 'Nuts', sub: 'Walnuts', price: 320, quantity: 22, description: 'عين جمل نصف حبة بلون فاتح وطعم حلو، مثالي للكيك والمعمول والحلويات.' },
  { title: 'مكسرات مشكلة فاخرة 1 كيلو', category: 'Nuts', sub: 'Mixed Nuts', price: 450, quantity: 18, description: 'خليط فاخر من اللوز والكاجو والبندق والفستق، محمص بالزيت النقي وملح خفيف.' },

  // منتجات سورية — Syrian Products
  { title: 'فستق حلبي أخضر مقشر 500 جرام', category: 'Syrian Products', sub: 'Aleppo Pistachios', price: 420, quantity: 20, description: 'فستق حلبي أخضر مقشر بالكامل، الأفضل لتزيين الحلويات الشامية والآيس كريم.' },
  { title: 'قطر بيتي جاهز 1 كيلو', category: 'Syrian Products', sub: 'Qatar', price: 55, quantity: 40, description: 'قطر بيتي جاهز بمكونات طبيعية، قوام مثالي للبقلاوة والكنافة والقطايف.' },
  { title: 'سمن عربي شامي أصلي 900 جرام', category: 'Syrian Products', sub: 'Arabic Ghee', price: 210, quantity: 25, description: 'سمن عربي شامي أصلي، نكهة قوية وعطر مميز، اللي بيفرق في الكنافة والمعمول والحلويات الشرقية.' },
  { title: 'معجون تمر سوري 1 كيلو', category: 'Syrian Products', sub: 'Date Paste', price: 95, quantity: 30, description: 'معجون تمر سوري ناعم بدون سكر مضاف، جاهز للمعمول والمبرومة والحلويات.' },

  // أدوات الحلواني — Baking Tools
  { title: 'قالب كيك سبرنج فورم 24 سم', category: 'Baking Tools', sub: 'Cake Pans', price: 220, quantity: 15, description: 'قالب كيك سبرنج فورم 24 سم بطبقة تيفل مانعة للالتصاق، قاعدة قابلة للفصل لسهولة إخراج الكيك.' },
  { title: 'مضرب كهربائي 5 سرعات', category: 'Baking Tools', sub: 'Whisks', price: 480, quantity: 12, description: 'مضرب كهربائي 5 سرعات مع 2 مضربين و2 عجانين، قوة 300 واط، مناسب لكل أعمال الحلويات.' },
  { title: 'ميزان مطبخ رقمي 10 كجم', category: 'Baking Tools', sub: 'Kitchen Scale', price: 190, quantity: 20, description: 'ميزان مطبخ رقمي دقيق حتى 10 كجم بدقة 1 جرام، شاشة LCD ووظيفة تصفير.' },
  { title: 'صينية فرن تيفل مستطيلة', category: 'Baking Tools', sub: 'Baking Trays', price: 160, quantity: 18, description: 'صينية فرن مستطيلة بطبقة تيفل سميكة، توزيع حرارة ممتاز، مناسبة للكيك الصواني والبسكوت.' },
  { title: 'سباتولا سيليكون مقاومة للحرارة', category: 'Baking Tools', sub: 'Spatulas', price: 45, quantity: 50, description: 'سباتولا سيليكون عالية الجودة مقاومة للحرارة حتى 230 درجة، لا تخدش أواني التيفلون.' },
  { title: 'قالب سيليكون روز 6 قوالب', category: 'Baking Tools', sub: 'Silicone Molds', price: 120, quantity: 22, description: 'قالب سيليكون روز لـ 6 قوالب منحنية، سهل التقشير ومثالي للموس والجيلي والشوكولاتة.' },

  // تزيين الكيك — Cake Decoration
  { title: 'سبرينكلز شوكولاتة 3 ألوان 500 جرام', category: 'Cake Decoration', sub: 'Sprinkles', price: 75, quantity: 35, description: 'سبرينكلز شوكولاتة مقرمشة بثلاث ألوان، لتزيين الكيك والدونات والكوكيز.' },
  { title: 'عجينة سكر فوندانت أبيض 1 كيلو', category: 'Cake Decoration', sub: 'Sugar Paste', price: 140, quantity: 20, description: 'فوندانت أبيض مطاطي سهل الفرد، قوام مثالي للتمثال والتغطية، مذاق جيد ولمعة مميزة.' },
  { title: 'طقم أدوات تشكيل فوندانت 14 قطعة', category: 'Cake Decoration', sub: 'Shaping Tools', price: 110, quantity: 25, description: 'طقم 14 قطعة أدوات تشكيل فوندانت بلاستيك آمن، لعمل الزهور والدموع والتفاصيل.' },

  // التغليف — Packaging
  { title: 'علب كيك مقاسات مختلفة (10 علب)', category: 'Packaging', sub: 'Cake Boxes', price: 130, quantity: 30, description: 'علب كيك كرتون مقوى بتجهيز سهل الطي، شفافة من الأعلى، متوفرة بمقاسات مختلفة.' },
  { title: 'علب حلويات شرقية (20 علبة)', category: 'Packaging', sub: 'Sweet Boxes', price: 100, quantity: 35, description: 'علب حلويات شرقية أنيقة بقسمة داخلية، مثالية للبقلاوة والمعمول والجلاش.' },
  { title: 'أكياس تغليف حلويات شفافة (100 كيس)', category: 'Packaging', sub: 'Bags', price: 60, quantity: 40, description: 'أكياس تغليف شفافة عالية الجودة مع رباط، مناسبة للكوكيز والمعمول والبسكوت.' },
  { title: 'استيكرات شكر يدوية (50 استيكر)', category: 'Packaging', sub: 'Stickers', price: 40, quantity: 45, description: 'استيكرات شكر بتصميمات يدوية أنيقة، دائرية 4 سم، تكتب عليها اسمك ورسالتك.' },

  // منتجات رمضان — Ramadan Products
  { title: 'قمر الدين شامي أصلي 500 جرام', category: 'Ramadan Products', sub: 'Qamar Al-Din', price: 120, quantity: 28, description: 'قمر الدين شامي أصلي من المشمش البلدي، قطع سميكة بلون وطعم أصيل، مثالي للعصير والحلويات.' },
  { title: 'تمر سيوي فاخر 1 كيلو', category: 'Ramadan Products', sub: 'Dates', price: 180, quantity: 30, description: 'تمر سيوي فاخر قوامه اللين وطعمه الكراميلي، الأشهر على مائدة الإفطار.' },
  { title: 'طقم تحضير كنافة وقطايف (3 قطع)', category: 'Ramadan Products', sub: 'Kunafa & Qatayef Supplies', price: 210, quantity: 15, description: 'طقم 3 قطع لتحضير الكنافة والقطايف: صينية دائرية، شبكة، ومقلمة عجينة.' },
];

const seedProducts = async () => {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');

    // Resolve category + subcategory names to ids
    const { rows: cats } = await client.query(`SELECT id, name FROM categories`);
    const { rows: subs } = await client.query(`SELECT id, name, category_id FROM subcategories`);
    const catByName = new Map(cats.map((c) => [c.name, c.id]));
    const subByName = new Map(subs.map((s) => [`${s.category_id}:${s.name}`, s.id]));

    let inserted = 0;
    for (const p of products) {
      const categoryId = catByName.get(p.category);
      if (!categoryId) {
        console.warn(`Category not found, skipping: ${p.category}`);
        continue;
      }
      const subId = subByName.get(`${categoryId}:${p.sub}`) || null;

      const { rows } = await client.query(
        `INSERT INTO products (title, slug, description, quantity, sold, price, colors, category_id)
         VALUES ($1, $2, $3, $4, 0, $5, '{}', $6)
         ON CONFLICT (slug) DO UPDATE SET
           description = EXCLUDED.description,
           quantity = EXCLUDED.quantity,
           price = EXCLUDED.price
         RETURNING id`,
        [p.title, slugify(p.title), p.description, p.quantity, p.price, categoryId]
      );
      const productId = rows[0].id;

      if (subId) {
        await client.query(
          `INSERT INTO product_subcategories (product_id, subcategory_id)
           VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [productId, subId]
        );
      }
      inserted += 1;
    }

    await client.query('COMMIT');
    console.log(`Seeded ${inserted} Laresa products ✔`);
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await getPool().end();
  }
};

seedProducts();
