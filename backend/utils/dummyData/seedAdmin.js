/**
 * إنشاء حساب أدمن لاريسا (مرة واحدة)
 * التشغيل: npm run seed:admin
 */
require('colors');
const dotenv = require('dotenv');
const User = require('../../models/userModel');
const dbConnection = require('../../config/database');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../../config.env') });
dbConnection();

const ADMIN_EMAIL = 'admin@laresa.com';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME = 'أدمن لاريسا';

const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      existing.role = 'admin';
      existing.name = ADMIN_NAME;
      await existing.save();
      console.log('تم تحديث حساب الأدمن الموجود.'.green.inverse);
    } else {
      await User.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: 'admin',
      });
      console.log('تم إنشاء حساب الأدمن بنجاح.'.green.inverse);
    }
    console.log('\n--- بيانات الدخول ---'.cyan);
    console.log('البريد:', ADMIN_EMAIL);
    console.log('كلمة المرور:', ADMIN_PASSWORD);
    console.log('رابط لوحة التحكم: http://localhost:5173/admin');
    console.log('(سجّل الدخول من الموقع ثم ادخل على /admin)\n');
    process.exit(0);
  } catch (err) {
    console.error('خطأ:', err.message);
    process.exit(1);
  }
};

seedAdmin();
