/**
 * إنشاء حساب أدمن لاريسا (مرة واحدة) — PostgreSQL
 * التشغيل: npm run seed:admin
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../config.env') });
const bcrypt = require('bcryptjs');
const { getPool } = require('../../db/pool');

const ADMIN_EMAIL = 'admin@laresa.com';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME = 'أدمن لاريسا';

const seedAdmin = async () => {
  const client = await getPool().connect();
  try {
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const { rows } = await client.query(
      `INSERT INTO users (name, slug, email, password, role, active)
       VALUES ($1, $2, LOWER($3), $4, 'admin', TRUE)
       ON CONFLICT (LOWER(email)) DO UPDATE
         SET role = 'admin', name = EXCLUDED.name
       RETURNING id`,
      [ADMIN_NAME, 'admin-laresa', ADMIN_EMAIL, hashed]
    );

    console.log('تم إنشاء/تحديث حساب الأدمن بنجاح ✔');
    console.log('\n--- بيانات الدخول ---');
    console.log('البريد:', ADMIN_EMAIL);
    console.log('كلمة المرور:', ADMIN_PASSWORD);
    console.log('رابط لوحة التحكم: http://localhost:5173/admin');
    console.log('(سجّل الدخول من الموقع ثم ادخل على /admin)\n');
  } catch (err) {
    console.error('خطأ:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await getPool().end();
  }
};

seedAdmin();
