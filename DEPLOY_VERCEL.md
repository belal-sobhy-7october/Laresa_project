# الرفع على Vercel

المشروع بيترفع كـ **مشروعين** على Vercel من نفس الريبو:

| المشروع | Root Directory | بيطلع إيه |
|---|---|---|
| `laresa-api` | `backend` | الـ API (Express كـ serverless function) — `backend/vercel.json` |
| `laresa-web` | `frontend` | الموقع (Vite) — `frontend/vercel.json` |

قاعدة البيانات والصور على **Supabase** (شوف [`supabase/README.md`](supabase/README.md)).

## 0) جهّز Supabase الأول
1. اعمل مشروع Supabase.
2. SQL Editor ← شغّل بالترتيب: `supabase/migrations/…0100_init_schema.sql` ثم `…0200_enable_rls.sql` ثم `…0300_storage_bucket.sql` ثم `supabase/seed.sql`.
3. خد من Supabase:
   - **Connect ← Transaction pooler** (بورت **6543**) → ده `DATABASE_URL`.
   - **Project Settings ← API**: `Project URL` → `SUPABASE_URL`، و `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`.

## 1) الـ API (`laresa-api`)
Vercel ← Add New ← Project ← اختار الريبو ← **Root Directory = `backend`** ← Framework: Other.

Environment Variables:

| المتغير | القيمة |
|---|---|
| `DATABASE_URL` | رابط الـ Transaction pooler (6543) |
| `JWT_SECRET_KEY` | نص عشوائي طويل |
| `JWT_EXPIRE_TIME` | `90d` |
| `NODE_ENV` | `production` |
| `SUPABASE_URL` | `https://PROJECT_REF.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | الـ service_role key |
| `BASE_URL` | رابط الـ API نفسه بعد أول deploy، مثلًا `https://laresa-api.vercel.app` |
| `FRONTEND_URL` | رابط الموقع، مثلًا `https://laresa-web.vercel.app` |
| `CORS_ORIGINS` | نفس رابط الموقع |

Deploy. اختبار: افتح `https://laresa-api.vercel.app/api/v1/products` المفروض يرجّع JSON فيه 33 منتج.

## 2) الموقع (`laresa-web`)
Add New ← Project ← نفس الريبو ← **Root Directory = `frontend`** ← Framework: Vite.

| المتغير | القيمة |
|---|---|
| `VITE_API_URL` | `https://laresa-api.vercel.app/api/v1` |

Deploy. بعدها ارجع لمشروع الـ API واتأكد إن `FRONTEND_URL` و `CORS_ORIGINS` = رابط الموقع الحقيقي، واعمل Redeploy.

## 3) الأدمن
من جهازك مرة واحدة (بنفس `DATABASE_URL`):
```bash
cd backend && npm install && npm run seed:admin
```
ادخل `https://laresa-web.vercel.app/login` بـ `admin@laresa.com` / `Admin@123` **وغيّر الباسورد فورًا**، وارفع صور المنتجات من `/admin/products`.

## ملاحظات
- الصور الجديدة بتترفع على Supabase Storage (bucket `uploads`) لأن ديسك Vercel للقراءة بس. الصور القديمة اللي في `backend/uploads` بتتخدم زي ما هي.
- لو `VITE_API_URL` اتغيّر لازم Redeploy للموقع (Vite بيحطه وقت الـ build).
- الدفع بالفيزا اختياري: `STRIPE_SECRET` و `STRIPE_WEBHOOK_SECRET`، والـ webhook على `https://laresa-api.vercel.app/webhook-checkout`.
