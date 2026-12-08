/**
 * Laresa API — comprehensive smoke tests
 * Usage: node tests/smokeTest.js  (server must be running on :8000)
 */
const BASE = 'http://localhost:8000';
const API = `${BASE}/api/v1`;

let passed = 0;
let failed = 0;
const failures = [];

const ok = (name, cond, extra = '') => {
  if (cond) {
    passed += 1;
    console.log(`  ✔ ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`  ✘ ${name} ${extra}`);
  }
};

const req = async (method, path, { token, body, raw } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* non-json */
  }
  return { status: res.status, json, text, headers: res.headers };
};

const timed = async (fn) => {
  const t0 = performance.now();
  const r = await fn();
  return { ...r, ms: Math.round(performance.now() - t0) };
};

(async () => {
  console.log('\n========== 1) Public read endpoints ==========');
  let r = await timed(() => req('GET', '/categories'));
  ok('GET /categories 200', r.status === 200, `got ${r.status}`);
  ok('categories have name + nameAr', r.json?.data?.[0]?.name && r.json?.data?.[0]?.nameAr !== undefined);
  ok('categories _id is UUID', /^[0-9a-f-]{36}$/.test(r.json?.data?.[0]?._id || ''));
  ok('categories list < 300ms', r.ms < 300, `${r.ms}ms`);

  r = await timed(() => req('GET', '/products?limit=10'));
  ok('GET /products 200', r.status === 200, `got ${r.status}`);
  ok('products paginationResult exists', !!r.json?.paginationResult?.numberOfPages);
  ok('product has imageCover full URL', (r.json?.data?.[0]?.imageCover || '').startsWith('http') || r.json?.data?.[0]?.imageCover === null);
  ok('product has category object', typeof r.json?.data?.[0]?.category === 'object');
  ok('products list < 400ms', r.ms < 400, `${r.ms}ms`);
  const productId = r.json.data[0]._id;

  // Pick a category that actually has subcategories AND products
  // (leftover test categories from previous runs may be empty)
  let categoryId = null;
  let subcategoryId = null;
  for (const c of r.json.data) {
    const catId = c.category?._id || c.category;
    if (!catId || catId === categoryId) continue;
    const nr = await req('GET', `/categories/${catId}/subcategories`);
    if (nr.status === 200 && nr.json?.results >= 1) {
      const pr = await req('GET', `/products?category=${catId}&limit=1`);
      if (pr.status === 200 && pr.json?.results >= 1) {
        categoryId = catId;
        subcategoryId = nr.json.data[0]._id;
        break;
      }
    }
  }

  r = await timed(() => req('GET', `/products/${productId}`));
  ok('GET /products/:id 200', r.status === 200, `got ${r.status}`);

  r = await req('GET', '/products/00000000-0000-4000-8000-000000000000');
  ok('GET /products/:bad-id 404', r.status === 404, `got ${r.status}`);

  r = await timed(() => req('GET', '/products?keyword=شوكولاتة'));
  ok('search keyword works (Arabic)', r.status === 200 && r.json.results >= 1, `${r.status}, results=${r.json?.results}`);
  ok('search < 400ms', r.ms < 400, `${r.ms}ms`);

  r = await req('GET', '/products?price[gte]=50&price[lte]=200');
  ok('price range filter works', r.status === 200 && r.json.data.every((p) => p.price >= 50 && p.price <= 200));

  r = await req('GET', '/products?sort=price&limit=5');
  const prices = r.json.data.map((p) => p.price);
  ok('sort by price asc', r.status === 200 && prices.every((p, i) => i === 0 || p >= prices[i - 1]));

  r = await req('GET', `/products?category=${categoryId}`);
  ok('filter by category works', r.status === 200 && r.json.results >= 1);

  r = await req('GET', '/brands');
  ok('GET /brands 200', r.status === 200);

  r = await req('GET', `/categories/${categoryId}/subcategories`);
  ok('nested subcategories route works', r.status === 200 && r.json.results >= 1);

  console.log('\n========== 2) Auth flows ==========');
  const email = `test_${Date.now()}@laresa.test`;
  r = await req('POST', '/auth/signup', { body: { name: 'Test User', email, password: 'secret123', passwordConfirm: 'secret123' } });
  ok('signup 201', r.status === 201, `got ${r.status}: ${JSON.stringify(r.json)?.slice(0, 120)}`);
  ok('signup returns token', !!r.json?.token);
  ok('signup response has no password field', r.json?.data?.password === undefined);
  ok('signup response has no password hash', !JSON.stringify(r.json).includes('$2a$') && !JSON.stringify(r.json).includes('$2b$'));

  r = await req('POST', '/auth/signup', { body: { name: 'Test User', email, password: 'secret123', passwordConfirm: 'secret123' } });
  ok('duplicate signup rejected', r.status === 400, `got ${r.status}`);

  r = await req('POST', '/auth/login', { body: { email, password: 'wrongpass' } });
  ok('wrong password 401', r.status === 401, `got ${r.status}`);

  r = await req('POST', '/auth/login', { body: { email: 'nouser@laresa.test', password: 'wrongpass' } });
  ok('unknown user 401 (no user enumeration)', r.status === 401 && r.json?.message === 'Incorrect email or password');

  r = await timed(() => req('POST', '/auth/login', { body: { email, password: 'secret123' } }));
  ok('login 200', r.status === 200, `got ${r.status}`);
  ok('cold login < 1500ms (bcrypt 12 rounds + pool warmup)', r.ms < 1500, `${r.ms}ms`);
  const userToken = r.json.token;
  ok('login has no password', r.json?.data?.password === undefined);

  r = await req('GET', '/users/getMe', { token: userToken });
  ok('getMe works', r.status === 200 && r.json?.data?.email === email);
  ok('getMe no password', r.json?.data?.password === undefined);

  r = await req('GET', '/users/getMe');
  ok('getMe without token 401', r.status === 401);

  r = await req('GET', '/users/getMe', { token: 'invalid.token.here' });
  ok('invalid token 401', r.status === 401);

  console.log('\n========== 3) RBAC ==========');
  r = await req('POST', '/categories', { token: userToken, body: { name: 'Hack Category' } });
  ok('user cannot create category (403)', r.status === 403, `got ${r.status}`);

  r = await req('GET', '/users', { token: userToken });
  ok('user cannot list users (403)', r.status === 403, `got ${r.status}`);

  r = await req('POST', '/auth/login', { body: { email: 'admin@laresa.com', password: 'Admin@123' } });
  ok('admin login works', r.status === 200, `got ${r.status}: ${JSON.stringify(r.json)?.slice(0, 100)}`);
  const adminToken = r.json?.token;

  r = await req('GET', '/users', { token: adminToken });
  ok('admin can list users', r.status === 200, `got ${r.status}`);

  r = await req('DELETE', `/products/${productId}`, { token: userToken });
  ok('user cannot delete product (403)', r.status === 403, `got ${r.status}`);

  console.log('\n========== 4) SQL injection & abuse attempts ==========');
  r = await req('GET', `/products?keyword=' OR 1=1; DROP TABLE products;--`);
  ok('SQLi in keyword is safe', r.status === 200, `got ${r.status}`);
  r = await req('GET', '/products');
  ok('products table still alive after DROP attempt', r.status === 200);

  r = await req('GET', `/products/${productId}' OR '1'='1`);
  ok('SQLi in :id rejected gracefully', r.status === 400 || r.status === 404, `got ${r.status}`);

  r = await req('GET', '/products?sort=price;DROP TABLE products;--');
  ok('SQLi in sort rejected gracefully', r.status === 200 || r.status === 400, `got ${r.status}`);

  r = await req('GET', "/products?title[$ne]=");
  ok('$ne injection in filter rejected/safe', [200, 400].includes(r.status), `got ${r.status}`);

  r = await req('POST', '/auth/login', { body: { email: "' OR '1'='1' --", password: 'x' } });
  ok('SQLi in login is safe', r.status === 400 || r.status === 401, `got ${r.status}`);

  r = await timed(() => req('GET', `/products?keyword=%27%3BSELECT%20pg_sleep(5)%3B--`));
  ok('time-based SQLi safe (no delay)', r.status === 200 && r.ms < 1000, `status=${r.status}, ${r.ms}ms`);

  console.log('\n========== 5) Addresses & Wishlist ==========');
  r = await req('POST', '/addresses', { token: userToken, body: { alias: 'Home', details: '12 Tahrir St', phone: '01012345678', city: 'Cairo', postalCode: '11511' } });
  ok('add address works', r.status === 200, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 100)}`);
  const addressId = r.json?.data?.[0]?._id;

  r = await req('GET', '/addresses', { token: userToken });
  ok('list addresses', r.status === 200 && r.json.results === 1);

  r = await req('POST', '/wishlist', { token: userToken, body: { productId } });
  ok('add to wishlist', r.status === 200, `got ${r.status}`);

  r = await req('POST', '/wishlist', { token: userToken, body: { productId } });
  ok('wishlist add is idempotent', r.status === 200);

  r = await req('GET', '/wishlist', { token: userToken });
  ok('wishlist lists full products', r.status === 200 && r.json.data?.[0]?.title && r.json.data[0].imageCover !== undefined);

  console.log('\n========== 6) Cart flow ==========');
  r = await req('POST', '/cart', { token: userToken, body: { productId, color: 'أحمر', quantity: 3 } });
  ok('add to cart with quantity works', r.status === 200, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 120)}`);
  ok('cart item has populated product', typeof r.json?.data?.cartItems?.[0]?.product === 'object' && !!r.json?.data?.cartItems[0].product?.title);
  const cartItemId = r.json?.data?.cartItems?.[0]?._id;
  const cartId = r.json?.data?._id;

  r = await req('POST', '/cart', { token: userToken, body: { productId, color: 'أحمر', quantity: 2 } });
  ok('same product+color bumps quantity', r.json?.data?.cartItems?.[0]?.quantity === 5, `qty=${r.json?.data?.cartItems?.[0]?.quantity}`);

  r = await req('POST', '/cart', { token: userToken, body: { productId, color: 'أزرق', quantity: 1 } });
  ok('same product different color = separate item', r.json?.data?.cartItems?.length === 2);

  r = await req('GET', '/cart', { token: userToken });
  ok('get cart', r.status === 200 && r.json.data.cartItems.length === 2);
  const expectedTotal = r.json.data.cartItems.reduce((s, i) => s + i.quantity * i.price, 0);
  ok('cart total correct', r.json.data.totalCartPrice === expectedTotal, `total=${r.json.data.totalCartPrice} expected=${expectedTotal}`);

  r = await req('PUT', `/cart/${cartItemId}`, { token: userToken, body: { quantity: 2 } });
  ok('update quantity works', r.status === 200 && r.json.data.cartItems[0].quantity === 2);

  r = await req('PUT', `/cart/${cartItemId}`, { token: userToken, body: { quantity: 0 } });
  ok('quantity 0 rejected', r.status === 400, `got ${r.status}`);

  r = await req('PUT', `/cart/${cartItemId}`, { token: userToken, body: { quantity: -5 } });
  ok('negative quantity rejected', r.status === 400, `got ${r.status}`);

  r = await req('DELETE', `/cart/${cartItemId}`, { token: userToken });
  ok('remove cart item', r.status === 200 && r.json.data.cartItems.length === 1);

  // Coupon (unique name per run — leftovers from previous runs must not clash)
  const couponName = `LARESA${Date.now()}`;
  r = await req('POST', '/coupons', { token: adminToken, body: { name: couponName, expire: new Date(Date.now() + 86400000), discount: 10 } });
  ok('admin creates coupon', r.status === 201, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 100)}`);

  r = await req('PUT', '/cart/applyCoupon', { token: userToken, body: { coupon: couponName } });
  ok('apply coupon works', r.status === 200, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 100)}`);
  ok('discount applied correctly', r.json?.data?.totalPriceAfterDiscount === Math.round((r.json?.data?.totalCartPrice || 0) * 0.9 * 100) / 100, `after=${r.json?.data?.totalPriceAfterDiscount}`);

  r = await req('PUT', '/cart/applyCoupon', { token: userToken, body: { coupon: 'NOPE123' } });
  ok('invalid coupon rejected', r.status === 400, `got ${r.status}`);

  console.log('\n========== 7) Orders flow ==========');
  // create a fresh buyer
  const buyerEmail = `buyer_${Date.now()}@laresa.test`;
  r = await req('POST', '/auth/signup', { body: { name: 'Buyer', email: buyerEmail, password: 'secret123', passwordConfirm: 'secret123' } });
  const buyerToken = r.json.token;

  r = await req('POST', '/cart', { token: buyerToken, body: { productId, quantity: 2 } });
  const buyerCartId = r.json?.data?._id;
  const unitPrice = r.json?.data?.cartItems?.[0]?.price;
  const stockBefore = (await req('GET', `/products/${productId}`)).json.data.quantity;

  r = await req('POST', `/orders/${buyerCartId}`, { token: buyerToken, body: { shippingAddress: { details: '5 Nile St', phone: '01111111111', city: 'Giza', postalCode: '12511' } } });
  ok('create cash order 201', r.status === 201, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 140)}`);
  const orderId = r.json?.data?._id;
  ok('order total = 2 * unitPrice', r.json?.data?.totalOrderPrice === unitPrice * 2, `total=${r.json?.data?.totalOrderPrice} expected=${unitPrice * 2}`);

  const stockAfter = (await req('GET', `/products/${productId}`)).json.data.quantity;
  ok('stock decremented by 2', stockAfter === stockBefore - 2, `before=${stockBefore} after=${stockAfter}`);
  ok('sold incremented by 2', (await req('GET', `/products/${productId}`)).json.data.sold >= 2);

  r = await req('GET', '/cart', { token: buyerToken });
  ok('cart cleared after order', r.status === 200 && r.json?.data === null && r.json?.numOfCartItems === 0, `got ${r.status}`);

  r = await req('GET', '/orders', { token: buyerToken });
  ok('buyer sees own orders only', r.status === 200 && r.json.results === 1 && r.json.data[0]._id === orderId);

  r = await req('GET', '/orders', { token: adminToken });
  ok('admin sees all orders', r.status === 200 && r.json.results >= 1);

  r = await req('GET', `/orders/${orderId}`, { token: userToken });
  ok('other user cannot view order (403)', r.status === 403, `got ${r.status}`);

  r = await req('PUT', `/orders/${orderId}/pay`, { token: adminToken });
  ok('admin marks order paid', r.status === 200 && r.json.data.isPaid === true);

  r = await req('PUT', `/orders/${orderId}/deliver`, { token: adminToken });
  ok('admin marks order delivered', r.status === 200 && r.json.data.isDelivered === true);

  r = await req('PUT', `/orders/${orderId}/pay`, { token: buyerToken });
  ok('user cannot mark order paid (403)', r.status === 403, `got ${r.status}`);

  console.log('\n========== 8) Reviews + ratings recalc ==========');
  // Clean leftover reviews from previous runs so exact-average assertions hold
  // (also exercises admin delete — admins bypass ownership checks)
  r = await req('GET', `/products/${productId}/reviews`);
  if (r.json?.data?.length) {
    for (const rev of r.json.data) {
      await req('DELETE', `/reviews/${rev._id}`, { token: adminToken });
    }
  }

  r = await req('POST', `/products/${productId}/reviews`, { token: buyerToken, body: { ratings: 5, title: 'منتج ممتاز' } });
  ok('create review works', r.status === 201, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 140)}`);
  const reviewId = r.json?.data?._id;

  r = await req('POST', `/products/${productId}/reviews`, { token: buyerToken, body: { ratings: 4, title: 'تاني' } });
  ok('duplicate review rejected', r.status === 400, `got ${r.status}`);

  r = await req('GET', `/products/${productId}`);
  ok('product ratings recalculated by trigger', Number(r.json.data.ratingsAverage) === 5 && r.json.data.ratingsQuantity === 1, `avg=${r.json.data.ratingsAverage} qty=${r.json.data.ratingsQuantity}`);

  r = await req('POST', `/products/${productId}/reviews`, { token: userToken, body: { ratings: 3, title: 'كويس' } });
  ok('second user review works', r.status === 201);
  const avg = (await req('GET', `/products/${productId}`)).json.data.ratingsAverage;
  ok('average updated to 4.0', Number(avg) === 4, `avg=${avg}`);

  r = await req('POST', `/products/${productId}/reviews`, { token: buyerToken, body: { ratings: 9, title: 'غلط' } });
  ok('rating > 5 rejected', r.status === 400, `got ${r.status}`);

  r = await req('GET', `/products/${productId}/reviews`);
  ok('list product reviews with user names', r.status === 200 && r.json.results === 2 && !!r.json.data[0].user?.name);

  r = await req('PUT', `/reviews/${reviewId}`, { token: buyerToken, body: { ratings: 4, title: 'معدلة' } });
  ok('owner updates review', r.status === 200, `got ${r.status}`);

  r = await req('PUT', `/reviews/${reviewId}`, { token: userToken, body: { ratings: 1 } });
  ok('other user cannot update review (ownership)', r.status === 400 || r.status === 403, `got ${r.status}`);

  r = await req('DELETE', `/reviews/${reviewId}`, { token: buyerToken });
  ok('owner deletes review', [200, 204].includes(r.status), `got ${r.status}`);

  const avgAfterDelete = (await req('GET', `/products/${productId}`)).json.data.ratingsAverage;
  ok('ratings recalculated after delete', Number(avgAfterDelete) === 3, `avg=${avgAfterDelete}`);

  console.log('\n========== 9) Admin CRUD ==========');
  const catName = `Test Category ${Date.now()}`;
  r = await req('POST', '/categories', { token: adminToken, body: { name: catName, nameAr: 'تصنيف تجريبي' } });
  ok('admin creates category', r.status === 201, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 120)}`);
  const testCatId = r.json?.data?._id;

  r = await req('POST', '/categories', { token: adminToken, body: { name: catName } });
  ok('duplicate category rejected', r.status === 400, `got ${r.status}`);

  r = await req('PUT', `/categories/${testCatId}`, { token: adminToken, body: { name: `${catName} Y` } });
  ok('admin updates category', r.status === 200 && r.json.data.name === `${catName} Y`);

  r = await req('DELETE', `/categories/${testCatId}`, { token: adminToken });
  ok('admin deletes category', r.status === 204, `got ${r.status}`);

  r = await req('POST', '/products', {
    token: adminToken,
    body: { title: 'منتج تجريبي للفحص', description: 'وصف طويل كفاية عن المنتج التجريبي لأغراض الاختبار فقط', quantity: 5, price: 42.5, category: categoryId, subcategories: [subcategoryId] },
  });
  ok('admin creates product (JSON)', r.status === 201, `got ${r.status}: ${JSON.stringify(r.json).slice(0, 140)}`);
  const testProductId = r.json?.data?._id;

  r = await req('GET', `/products?subcategory=${subcategoryId}`);
  ok('subcategory filter works', r.status === 200 && r.json.results >= 1, `results=${r.json?.results}`);

  r = await req('PUT', `/products/${testProductId}`, { token: adminToken, body: { price: 39.99, quantity: 10 } });
  ok('admin updates product', r.status === 200 && Number(r.json.data.price) === 39.99);

  r = await req('DELETE', `/products/${testProductId}`, { token: adminToken });
  ok('admin deletes product', r.status === 204, `got ${r.status}`);

  console.log('\n========== 10) Profile & password flows ==========');
  r = await req('PUT', '/users/updateMe', { token: userToken, body: { name: 'Updated Name', email, phone: '01012345678' } });
  ok('updateMe works', r.status === 200 && r.json?.data?.name === 'Updated Name', `got ${r.status}: ${JSON.stringify(r.json).slice(0, 100)}`);

  r = await req('PUT', '/users/changeMyPassword', { token: userToken, body: { currentPassword: 'WRONG', password: 'newsecret123', passwordConfirm: 'newsecret123' } });
  ok('changeMyPassword verifies current password', r.status === 400, `got ${r.status}`);

  r = await timed(() => req('PUT', '/users/changeMyPassword', { token: userToken, body: { currentPassword: 'secret123', password: 'newsecret123', passwordConfirm: 'newsecret123' } }));
  ok('changeMyPassword works + returns new token', r.status === 200 && !!r.json?.token, `got ${r.status}`);

  const newToken = r.json?.token;
  r = await req('GET', '/users/getMe', { token: userToken });
  ok('old token revoked after password change', r.status === 401, `got ${r.status}`);
  r = await req('GET', '/users/getMe', { token: newToken });
  ok('new token works', r.status === 200);

  r = await req('DELETE', '/users/deleteMe', { token: newToken });
  ok('deleteMe deactivates account', [200, 204].includes(r.status), `got ${r.status}`);
  r = await req('GET', '/users/getMe', { token: newToken });
  ok('deactivated account cannot use token', r.status === 401, `got ${r.status}`);

  console.log('\n========== 11) Security headers ==========');
  r = await fetch(BASE);
  const h = r.headers;
  ok('helmet: x-content-type-options', h.get('x-content-type-options') === 'nosniff');
  ok('helmet: x-frame-options', h.get('x-frame-options') !== null);
  ok('helmet: strict-transport-security or hide-powered-by', h.get('x-powered-by') === null || h.get('strict-transport-security') !== null);
  ok('x-powered-by hidden', h.get('x-powered-by') === null, `x-powered-by=${h.get('x-powered-by')}`);

  console.log('\n========== 12) Validation abuse ==========');
  r = await req('POST', '/auth/signup', { body: { name: 'x', email: 'not-an-email', password: '1', passwordConfirm: '2' } });
  ok('bad signup → 400 with errors array', r.status === 400 && Array.isArray(r.json?.errors), `got ${r.status}`);

  r = await req('POST', '/products', { token: adminToken, body: { title: 'x', description: 'short', quantity: -5, price: 999999999, category: categoryId } });
  ok('bad product → 400', r.status === 400, `got ${r.status}`);

  r = await req('POST', '/cart', { token: userToken || newToken, body: { productId: 'DROP ALL' } });
  ok('bad productId in cart rejected', r.status === 400 || r.status === 401 || r.status === 404, `got ${r.status}`);

  // XSS payload storage check — stored as inert text (React escapes on render)
  // (admin role is blocked from address routes by design; the first user's token
  //  was revoked by the password-change flow, so use the still-active buyer)
  r = await req('POST', '/addresses', { token: buyerToken, body: { alias: '<script>alert(1)</script>', details: 'test', phone: '01012345678', city: 'Cairo' } });
  ok('XSS payload stored as text (no server execution)', r.status === 200 && r.json.data[0].alias === '<script>alert(1)</script>', `got ${r.status}`);

  console.log('\n========== 13) Performance ==========');
  const t1 = await timed(() => req('GET', '/products?limit=50'));
  ok('GET /products (50) < 300ms', t1.ms < 300, `${t1.ms}ms`);
  const t2 = await timed(() => req('GET', '/products?limit=50'));
  ok('GET /products cached/warm < 150ms', t2.ms < 150, `${t2.ms}ms`);
  const t3 = await timed(() => req('GET', '/categories'));
  ok('GET /categories warm < 100ms', t3.ms < 100, `${t3.ms}ms`);
  const t4 = await timed(() => req('GET', '/products?keyword=ش&limit=50'));
  ok('Arabic search < 400ms', t4.ms < 400, `${t4.ms}ms`);

  // Concurrent requests — stability under load
  const t0 = performance.now();
  const results = await Promise.all(Array.from({ length: 30 }, () => req('GET', '/products?limit=20')));
  const allOk = results.every((x) => x.status === 200);
  ok('30 concurrent requests all 200', allOk);
  ok('30 concurrent < 2s total', performance.now() - t0 < 2000, `${Math.round(performance.now() - t0)}ms`);

  console.log('\n================================================');
  console.log(`PASSED: ${passed}   FAILED: ${failed}`);
  if (failures.length) {
    console.log('\nFailed tests:');
    failures.forEach((f) => console.log(`  ✘ ${f}`));
  }
  console.log('================================================\n');
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error('Test runner crashed:', e);
  process.exit(1);
});
