# مراجعة API لاريسا — دليل الفرونت اند (React)

هذا الملف مرجع للربط بين الـ Backend وواجهة React.

> **تحديث PostgreSQL:** الـ backend انتقل من MongoDB إلى PostgreSQL (جاهز لـ Supabase).
> أهم ما يتعلق بالفرونت اند:
> - كل الـ `_id` صارت **UUID** (كانت ObjectId) — نفس طريقة الاستخدام، لا تغيير في الكود.
> - شكل الاستجابات كما هو تماماً (`_id`, `cartItems`, `paginationResult`, `{ data }`).
> - الحقول المتداخلة (التصنيف داخل المنتج، المنتج داخل السلة، المستخدم داخل التقييم) **مُعطّبة (populated)** كما كان في Mongo.
> - `changeMyPassword` و `resetPassword` يُرجعان **توكن جديد** — احفظه فوراً لأن القديم يُلغى.
> - التقييمات: الحقول `ratings` (رقم) و `title` (نص) — وليست `rating`/`comment`.
> - سلة/مفضلة/عناوين/طلبات: متاحة لدور `user` و `admin` و `manager`.

---

## 1. Base URL و المصادقة

| البند | القيمة |
|--------|--------|
| **Base URL** | `http://localhost:8000` (تطوير) أو نفس الدومين عند النشر |
| **Prefix** | كل الـ API تحت `/api/v1/` |
| **المصادقة** | JWT في الهيدر: `Authorization: Bearer <token>` |
| **Token** | يُرجع من `POST /auth/login` و `POST /auth/signup` في الجسم: `{ data, token }` |

الفرونت يحفظ الـ `token` (مثلاً في localStorage أو memory) ويرسله مع كل طلب محمي:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

---

## 2. شكل الاستجابة والأخطاء

- **نجاح (قائمة):**  
  `{ results: number, paginationResult: { currentPage, limit, numberOfPages, next?, prev? }, data: [] }`

- **نجاح (عنصر واحد):**  
  `{ data: {} }`

- **خطأ:**  
  `{ status: 'error', message: string }`  
  مع `statusCode` من الـ HTTP (401, 403, 404, 500...).

---

## 3. المسارات حسب الوظيفة

### 3.1 Auth — عام (بدون توكن)

| Method | المسار | الوصف | Body (JSON) |
|--------|--------|--------|-------------|
| POST | `/api/v1/auth/signup` | تسجيل مستخدم جديد | `name`, `email`, `password`, `passwordConfirm` |
| POST | `/api/v1/auth/login` | تسجيل دخول | `email`, `password` |
| POST | `/api/v1/auth/forgotPassword` | طلب كود إعادة تعيين كلمة المرور | `email` |
| POST | `/api/v1/auth/verifyResetCode` | التحقق من الكود | `resetCode` |
| PUT | `/api/v1/auth/resetPassword` | تعيين كلمة مرور جديدة | `email`, `newPassword` |

**ملاحظات:**
- `signup`: الـ slug يُنشأ من `name` تلقائياً.
- `login` و `signup`: الاستجابة تحتوي `data` (المستخدم بدون password) و `token`.

---

### 3.2 التصنيفات والتصنيفات الفرعية — عام

| Method | المسار | الوصف | ملاحظات |
|--------|--------|--------|----------|
| GET | `/api/v1/categories` | كل التصنيفات | يدعم `page`, `limit`, `sort`, `keyword` (على الاسم) |
| GET | `/api/v1/categories/:id` | تصنيف واحد | |
| GET | `/api/v1/categories/:categoryId/subcategories` | التصنيفات الفرعية لتصنيف معين | استخدمه لقائمة الفرعي في الصفحة |
| GET | `/api/v1/subcategories` | كل التصنيفات الفرعية | اختياري: `?category=<categoryId>` للفلترة |

**شكل التصنيف (Category):**
- `_id`, `name`, `nameAr`, `slug`, `image` (رابط كامل إذا وُجد)، `createdAt`, `updatedAt`

**شكل التصنيف الفرعي (SubCategory):**
- `_id`, `name`, `nameAr`, `slug`, `category` (id أو object حسب الـ populate)، `createdAt`, `updatedAt`

---

### 3.3 المنتجات — عام (القراءة بدون توكن)

| Method | المسار | الوصف | Query params |
|--------|--------|--------|--------------|
| GET | `/api/v1/products` | قائمة المنتجات | انظر الجدول تحت |
| GET | `/api/v1/products/:id` | منتج واحد | |

**Query params للمنتجات (GET /products):**

| Param | الوصف |
|-------|--------|
| `page` | رقم الصفحة (افتراضي 1) |
| `limit` | عدد النتائج في الصفحة (افتراضي 50) |
| `sort` | ترتيب، مثال: `price`, `-price`, `-sold`, `ratingsAverage` |
| `keyword` | بحث في `title` و `description` |
| `category` | فلترة حسب تصنيف: `category=<categoryId>` |
| `price[gte]`, `price[lte]` | سعر من – إلى |

**شكل المنتج (Product):**
- `_id`, `title`, `slug`, `description`, `quantity`, `sold`, `price`, `priceAfterDiscount`, `colors[]`, `imageCover`, `images[]`, `category` (object به `name`), `subcategories[]`, `brand`, `ratingsAverage`, `ratingsQuantity`, `createdAt`, `updatedAt`
- الصور تُرجع كروابط كاملة (BASE_URL من السيرفر).

---

### 3.4 التقييمات (Reviews) — تحت المنتج

| Method | المسار | الوصف | Auth |
|--------|--------|--------|------|
| GET | `/api/v1/products/:productId/reviews` | تقييمات المنتج | عام |
| POST | `/api/v1/products/:productId/reviews` | إضافة تقييم | user + Bearer |
| GET | `/api/v1/products/:productId/reviews/:id` | تقييم واحد | عام |
| PUT | `/api/v1/products/:productId/reviews/:id` | تعديل تقييم | user |
| DELETE | `/api/v1/products/:productId/reviews/:id` | حذف تقييم | user / admin / manager |

**إنشاء تقييم (POST):**  
Body: `rating` (1–5), `comment` (نص). الـ `productId` و `userId` يضيفهم الباك اند.

---

### 3.5 المستخدم (يحتاج توكن)

كل الطلبات تحتاج: `Authorization: Bearer <token>`.

| Method | المسار | الوصف | الصلاحية |
|--------|--------|--------|----------|
| GET | `/api/v1/users/getMe` | بيانات المستخدم الحالي | أي مسجل دخول |
| PUT | `/api/v1/users/changeMyPassword` | تغيير كلمة المرور | user |
| PUT | `/api/v1/users/updateMe` | تحديث الاسم/الصورة/الخ | user |
| DELETE | `/api/v1/users/deleteMe` | تعطيل الحساب | user |

---

### 3.6 العناوين (Addresses) — user فقط

| Method | المسار | الوصف | Body |
|--------|--------|--------|------|
| GET | `/api/v1/addresses` | عناوين المستخدم | — |
| POST | `/api/v1/addresses` | إضافة عنوان | `alias`, `details`, `phone`, `city`, `postalCode` |
| DELETE | `/api/v1/addresses/:addressId` | حذف عنوان | — |

---

### 3.7 قائمة الأمنيات (Wishlist) — user فقط

| Method | المسار | الوصف | Body |
|--------|--------|--------|------|
| GET | `/api/v1/wishlist` | منتجات المفضلة | — |
| POST | `/api/v1/wishlist` | إضافة منتج | `productId` |
| DELETE | `/api/v1/wishlist/:productId` | إزالة منتج | — |

---

### 3.8 السلة (Cart) — user فقط

| Method | المسار | الوصف | Body |
|--------|--------|--------|------|
| GET | `/api/v1/cart` | سلة المستخدم | — |
| POST | `/api/v1/cart` | إضافة منتج | `productId`, `color?` |
| DELETE | `/api/v1/cart` | تفريغ السلة | — |
| PUT | `/api/v1/cart/applyCoupon` | تطبيق كوبون | `coupon` (اسم الكوبون) |
| PUT | `/api/v1/cart/:itemId` | تغيير الكمية | `quantity` |
| DELETE | `/api/v1/cart/:itemId` | حذف صنف من السلة | — |

**ملاحظة:** `itemId` هو `_id` عنصر داخل `cart.cartItems[]` وليس `productId`.

---

### 3.9 الطلبات (Orders) — تحتاج توكن

| Method | المسار | الوصف | الصلاحية |
|--------|--------|--------|----------|
| GET | `/api/v1/orders` | قائمة الطلبات | user: طلباته فقط؛ admin/manager: الكل |
| GET | `/api/v1/orders/:id` | تفاصيل طلب | صاحب الطلب أو admin/manager |
| POST | `/api/v1/orders/:cartId` | إنشاء طلب (كاش) | user |
| GET | `/api/v1/orders/checkout-session/:cartId` | جلسة دفع أونلاين (Stripe) | user |

**إنشاء طلب (POST /orders/:cartId):**  
Body: `shippingAddress`: `{ details, phone, city, postalCode }`.

**شكل الطلب (Order):**
- `user`, `cartItems[]` (كل item: product, quantity, color, price), `shippingAddress`, `totalOrderPrice`, `paymentMethodType` (card/cash), `isPaid`, `paidAt`, `isDelivered`, `deliveredAt`, `createdAt`, إلخ.

---

### 3.10 البراندات (Brands) — عام للقراءة

| Method | المسار | الوصف |
|--------|--------|--------|
| GET | `/api/v1/brands` | قائمة البراندات |
| GET | `/api/v1/brands/:id` | براند واحد |

---

## 4. أدوار المستخدم (للصلاحيات في الفرونت)

| Role | الوصف |
|------|--------|
| `user` | عميل: سلة، طلبات، عناوين، أمنيات، تقييمات |
| `manager` | مثل الأدمن لكن بدون حذف تصنيفات/منتجات (حسب الباك اند) |
| `admin` | صلاحيات كاملة |

الفرونت يمكنه إخفاء/إظهار أقسام الإدارة حسب `data.role` من المستخدم بعد تسجيل الدخول.

---

## 5. صور المنتجات والتصنيفات

- الصور تُخدم كـ static من السيرفر.
- في الاستجابة، الحقول `imageCover` و `images` و `category.image` تأتي كروابط كاملة (مثل `BASE_URL/products/xxx`).
- تأكد أن `BASE_URL` في الـ Backend يطابق الدومين الذي يستخدمه الفرونت (مثلاً `http://localhost:8000` في التطوير).

---

## 6. زرع بيانات لاريسا

قبل تجربة الفرونت، شغّل زرع التصنيفات والتصنيفات الفرعية:

```bash
npm run seed:laresa
```

ثم استخدم:
- `GET /api/v1/categories` لعرض التصنيفات الرئيسية (مع `nameAr`).
- `GET /api/v1/categories/:categoryId/subcategories` لقوائم التصنيفات الفرعية في كل قسم.

---

## 7. ملخص سريع لصفحات الفرونت المتوقعة

| الصفحة / الوظيفة | الـ API المستخدم |
|-------------------|------------------|
| الصفحة الرئيسية | GET categories, GET products (أحدث أو مميز) |
| صفحة التصنيف / الفرعي | GET categories, GET subcategories, GET products?category= |
| صفحة المنتج | GET product by id, GET product reviews |
| البحث | GET products?keyword= |
| تسجيل / دخول | POST auth/signup, POST auth/login |
| الملف الشخصي | GET users/getMe, PUT updateMe, PUT changeMyPassword |
| العناوين | GET/POST/DELETE addresses |
| المفضلة | GET/POST/DELETE wishlist |
| السلة | GET/POST/PUT/DELETE cart, PUT cart/applyCoupon |
| الطلبات | POST orders/:cartId (كاش)، أو checkout-session ثم ويب هوك للكارد |
| قائمة طلباتي | GET orders |

---

## 8. ملف البيئة المقترح للفرونت (React)

```env
VITE_API_URL=http://localhost:8000/api/v1
# أو
REACT_APP_API_URL=http://localhost:8000/api/v1
```

استخدم هذا الـ base في كل استدعاءات الـ API من React (axios أو fetch).

---

هذا الملف يكفي كمرجع لربط فرونت React مع API لاريسا. عند البدء في الفرونت يمكن الاعتماد عليه لمعرفة المسارات والأجسام والمصادقة.
