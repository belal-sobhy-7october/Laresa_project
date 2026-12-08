# Supabase — قاعدة البيانات (آخر مرحلة)

الفولدر دا فيه SQL بس. محدش بيتصل بسوبابيز من الكود دا؛ التطبيق بيتعمل يدوي.

| الملف | بيعمل إيه |
|---|---|
| `migrations/20261208000100_init_schema.sql` | كل الجداول والـ indexes والـ triggers (نسخة من `backend/db/schema.sql` متظبطة لسوبابيز: `pg_trgm` في schema `extensions` والـ functions بـ `search_path` ثابت). |
| `migrations/20261208000200_enable_rls.sql` | تفعيل RLS على كل الـ 14 جدول ومنع `anon` و`authenticated` من أي وصول مباشر. الباك إند مش بيتأثر لأنه بيتصل كـ `postgres` (صاحب الجداول). |
| `seed.sql` | 7 تصنيفات + 35 تصنيف فرعي + 33 منتج. آمن يتشغل أكتر من مرة. |

> الأدمن مش موجود في الـ seed عشان مفيش باسورد متشفر يتحط في git. اعمله بـ `cd backend && npm run seed:admin` وغيّر الباسورد بعدها.

## طريقة التطبيق

**أ) من لوحة سوبابيز (الأسهل):** SQL Editor ← الصق الملفات بالترتيب ده وشغّلها:
1. `migrations/20261208000100_init_schema.sql`
2. `migrations/20261208000200_enable_rls.sql`
3. `seed.sql`

**ب) بالـ Supabase CLI:**
```bash
supabase link --project-ref <PROJECT_REF>
supabase db push            # بيطبّق الـ migrations
# الـ seed: الصق seed.sql في SQL Editor مرة واحدة (db push مش بيشغّله على المشروع الأونلاين)
```

بعدها في `backend/config.env`:
```
DATABASE_URL=postgresql://postgres.<PROJECT_REF>:<PASSWORD>@aws-0-<REGION>.pooler.supabase.com:5432/postgres
```
(Session pooler، بورت 5432. الـ SSL بيتفعّل لوحده في `backend/db/pool.js`.)

## اتختبر إزاي
الملفات اتطبّقت على PostgreSQL 16 فاضي فيه رولز `anon`/`authenticated` زي سوبابيز، مرتين ورا بعض (idempotent)، وبعدين الباك إند اشتغل عليها و`backend/tests/smokeTest.js` عدّى **114/114**. ورول `anon` اترفض لما حاول يقرا `users`.

## ملاحظة عن الصور
رفع الصور لسه على ديسك السيرفر (`backend/uploads`). لو الاستضافة مش بتحفظ الملفات (Render/Railway المجاني مثلاً) الصور هتتمسح مع كل deploy؛ الحل بعد التسليم هو Supabase Storage.
