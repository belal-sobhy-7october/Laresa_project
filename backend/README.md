# Laresa API

**لاريسا** — متجر متخصص في:

- 🍰 **أدوات الحلواني**
- 🥣 **خامات الحلويات**
- 🇸🇾 **منتجات سورية**
- 🥜 **مكسرات**
- 🌙 **عروض رمضان**

## مميزات الموقع

| الميزة | الوصف |
|--------|--------|
| **عرض المنتجات** | تصفح وبحث وفلترة المنتجات |
| **التصنيفات** | تصنيفات رئيسية وتصنيفات فرعية |
| **الطلب** | سلة مشتريات، كوبونات، طلبات (كاش / أونلاين) |
| **تواصل مع المحل** | يمكن إضافة endpoint للتواصل لاحقاً |

## التصنيفات الأساسية (Laresa)

| # | التصنيف (EN) | التصنيف (AR) |
|---|--------------|--------------|
| 1 | Baking Ingredients | خامات الحلويات |
| 2 | Nuts | المكسرات |
| 3 | Syrian Products | منتجات سورية |
| 4 | Baking Tools | أدوات الحلواني |
| 5 | Cake Decoration | تزيين الكيك |
| 6 | Packaging | التغليف |
| 7 | Ramadan Products | منتجات رمضان |

كل تصنيف له تصنيفات فرعية (SubCategories) — انظر الملف `utils/dummyData/laresaSeeder.js` للقائمة الكاملة.

## التشغيل

قاعدة البيانات **PostgreSQL** (متوافق مع Supabase — نفس الكود يعمل على الاثنين).

```bash
# تثبيت الحزم
npm install

# 1) أنشئ config.env من config.env.example
#    وضبط DATABASE_URL مثل:
#    محلي:  postgresql://postgres:pass@localhost:5432/laresa
#    Supabase: postgresql://postgres.[project-ref]:pass@aws-0-[region].pooler.supabase.com:6543/postgres
#    (الاتصال السحابي يستخدم SSL تلقائياً)

# 2) إنشاء الـ schema (idempotent — آمن لإعادة التشغيل)
npm run migrate

# 3) زرع البيانات بالترتيب:
npm run seed:laresa    # التصنيفات + التصنيفات الفرعية
npm run seed:products  # المنتجات (يتطلب seed:laresa أولاً)
npm run seed:admin     # حساب الأدمن (admin@laresa.com / Admin@123)

# 4) تشغيل السيرفر (تطوير)
npm run start:dev
```

### الاختبارات

```bash
# السيرفر يجب أن يعمل على :8000 ثم:
node tests/smokeTest.js   # 114 اختبار: CRUD، مصادقة، صلاحيات، SQLi، سلة/طلبات/تقييمات، أداء
```

### ملاحظات تقنية

- **الهوية**: كل الجداول تستخدم `UUID` بدلاً من ObjectId، والاستجابات ترجع `_id` للتوافق مع الفرونت اند.
- **المعاملات (Transactions)**: إنشاء الطلب عملية واحدة ذرّية (قفل السلة → فحص المخزون → إنشاء الطلب → خصم المخزون → مسح السلة).
- **التقييمات**: إعادة حساب متوسط تقييم المنتج تتم عبر Postgres Trigger (`sync_product_ratings`).
- **الأمان**: كل الاستعلامات parameterized، فلترة الأعمدة whitelisted، rate limit قابل للضبط عبر `RATE_LIMIT_MAX`.

## الـ API

| المسار | الوصف |
|--------|--------|
| `GET /api/v1/categories` | قائمة التصنيفات |
| `GET /api/v1/subcategories` | التصنيفات الفرعية (مع فلتر حسب التصنيف) |
| `GET /api/v1/products` | المنتجات |
| `POST /api/v1/auth/signup` | تسجيل مستخدم |
| `POST /api/v1/auth/login` | تسجيل دخول |
| `POST /api/v1/cart` | إضافة للسلة |
| `POST /api/v1/orders` | إنشاء طلب |
| ... | باقي الـ routes كما في المشروع الأصلي |

## الحقول العربية

- **التصنيفات**: الحقل `nameAr` للاسم بالعربية.
- **التصنيفات الفرعية**: الحقل `nameAr` للاسم بالعربية.

يمكن للفرونت اند استخدام `name` و `nameAr` لعرض الاسم بالإنجليزي أو العربي.

---

Laresa — متجرك المتخصص في أدوات وخامات الحلويات والمكسرات ومنتجات رمضان.
