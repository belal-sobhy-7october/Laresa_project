# Laresa — لاريسا

متجر أونلاين لأدوات الحلواني وخامات الحلويات والمنتجات السورية والمكسرات وعروض رمضان.

| الجزء | التقنية | الفولدر |
|---|---|---|
| الواجهة | React 19 + Vite + Tailwind (عربي RTL / إنجليزي) | `frontend/` |
| الـ API | Node.js + Express + PostgreSQL (`pg`) | `backend/` |
| قاعدة البيانات | Supabase (PostgreSQL) — SQL جاهز | `supabase/` |

## التشغيل محليًا

المتطلبات: Node.js 18+ و PostgreSQL (محلي أو Supabase).

```bash
# 1) الباك إند
cd backend
cp config.env.example config.env      # عدّل DATABASE_URL و JWT_SECRET_KEY
npm install
npm run migrate                        # إنشاء الجداول
npm run seed:laresa && npm run seed:products && npm run seed:admin
npm run start:dev                      # http://localhost:8000

# 2) الواجهة (ترمنال تاني)
cd frontend
cp .env.example .env                   # VITE_API_URL=http://localhost:8000/api/v1
npm install
npm run dev                            # http://localhost:5173
```

حساب الأدمن التجريبي: `admin@laresa.com` / `Admin@123` (غيّره قبل التسليم).

## لوحة الأدمن (`/admin`)

الداشبورد (إيرادات، طلبات غير مدفوعة/لم تُوصَّل، مخزون قليل، آخر الطلبات) — الطلبات (تأكيد الدفع والتوصيل + التفاصيل) — المنتجات — التصنيفات — التصنيفات الفرعية — البراندات — الكوبونات — المستخدمين والصلاحيات.

## الاختبارات والجودة

```bash
cd backend && npm run start:dev        # لازم السيرفر يكون شغال
node tests/smokeTest.js                # 114 اختبار
cd frontend && npm run lint && npm run build
```

## قاعدة البيانات على Supabase

كل الـ SQL في [`supabase/`](supabase/README.md): الـ schema، تفعيل Row Level Security، وبيانات الكتالوج. اتبع الخطوات هناك وبعدين حط `DATABASE_URL` بتاع سوبابيز في `backend/config.env`.

## متغيرات البيئة المهمة (backend/config.env)

| المتغير | الاستخدام |
|---|---|
| `DATABASE_URL` | رابط PostgreSQL / Supabase |
| `JWT_SECRET_KEY`, `JWT_EXPIRE_TIME` | تسجيل الدخول |
| `PORT` (افتراضي 8000), `BASE_URL` | السيرفر وروابط الصور |
| `FRONTEND_URL` | رجوع العميل بعد الدفع بالفيزا |
| `CORS_ORIGINS` | دومينات الواجهة المسموحة (مفصولة بفاصلة). فاضي = الكل مسموح (للتطوير بس) |
| `RATE_LIMIT_MAX` | عدد الطلبات لكل IP كل 15 دقيقة |
| `EMAIL_*` | إيميل استرجاع الباسورد |
| `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET` | الدفع بالفيزا (اختياري) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | رفع الصور على Supabase Storage (لازم على Vercel) |

## الرفع على Vercel

خطوة بخطوة في [`DEPLOY_VERCEL.md`](DEPLOY_VERCEL.md): مشروعين (الـ API من `backend/` والموقع من `frontend/`) + Supabase للداتا والصور.

## قبل النشر (Production)
- `NODE_ENV=production` و `JWT_SECRET_KEY` عشوائي وطويل.
- `CORS_ORIGINS` = دومين الواجهة بالظبط.
- غيّر باسورد الأدمن.
- ارفع صور المنتجات من لوحة الأدمن (كل المنتجات حاليًا من غير صور).

تفاصيل الـ API: [`backend/docs/API_REVIEW_FOR_FRONTEND.md`](backend/docs/API_REVIEW_FOR_FRONTEND.md) — تقرير الجودة: [`QA_REPORT.md`](QA_REPORT.md).
