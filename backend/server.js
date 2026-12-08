const path = require('path');

const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');

dotenv.config({ path: path.join(__dirname, 'config.env') });
// تجنّب كسر الاتصال بقاعدة البيانات إذا وُضعت مسافة بعد = في DATABASE_URL
if (process.env.DATABASE_URL) process.env.DATABASE_URL = process.env.DATABASE_URL.trim();
if (process.env.DB_URI) process.env.DB_URI = process.env.DB_URI.trim();
const ApiError = require('./utils/apiError');
const globalError = require('./middlewares/errorMiddleware');
const dbConnection = require('./config/database');
// Routes
const mountRoutes = require('./routes');
const { webhookCheckout } = require('./services/orderService');

const isServerless = Boolean(process.env.VERCEL);

// Connect with db (PostgreSQL / Supabase). On Vercel the pool is created
// lazily on the first query, so a cold start doesn't block on a test query.
if (!isServerless) dbConnection();

// express app
const app = express();

// Behind Vercel / a reverse proxy the client IP is in X-Forwarded-For;
// without this every visitor would share one rate-limit bucket.
if (isServerless || process.env.TRUST_PROXY) app.set('trust proxy', 1);

// Security: set secure HTTP headers
app.use(helmet({ contentSecurityPolicy: false }));

// Enable other domains to access your application
// CORS: restrict to the storefront origin(s) when CORS_ORIGINS is set
// (comma-separated). Without it, every origin is allowed (local development).
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const corsOptions = allowedOrigins.length
  ? {
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        return cb(new ApiError(`Origin not allowed by CORS: ${origin}`, 403));
      },
    }
  : {};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// compress all responses
app.use(compression());

// Checkout webhook
app.post(
  '/webhook-checkout',
  express.raw({ type: 'application/json' }),
  webhookCheckout
);

// Middlewares
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'uploads')));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
  console.log(`mode: ${process.env.NODE_ENV}`);
}

// Limit each IP (env-tunable; sane default for a real storefront)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 300,
  message: { status: 'fail', message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply the rate limiting middleware to all requests
app.use('/api', limiter);

// Middleware to protect against HTTP Parameter Pollution attacks
app.use(
  hpp({
    whitelist: [
      'price',
      'sold',
      'quantity',
      'ratingsAverage',
      'ratingsQuantity',
    ],
  })
);

// صفحة ترحيب عند فتح البورت 8000 في المتصفح
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head><meta charset="UTF-8"><title>Laresa API</title></head>
    <body style="font-family: sans-serif; padding: 2rem; text-align: center; background: #faf8f5;">
      <h1>🍰 Laresa API</h1>
      <p>هذا هو الباك اند (API) فقط. الواجهة الأمامية للموقع على:</p>
      <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="color: #8b6914; font-weight: bold;">${process.env.FRONTEND_URL || 'http://localhost:5173'}</a> (الواجهة)</p>
      <p style="color: #666;">شغّل الفرونت من مجلد <code>frontend</code> بأمر: <code>npm run dev</code></p>
    </body>
    </html>
  `);
});

// Mount Routes
mountRoutes(app);

app.all('*', (req, res, next) => {
  next(new ApiError(`Can't find this route: ${req.originalUrl}`, 404));
});

// Global error handling middleware for express
app.use(globalError);

// Vercel imports the app (api/index.js); locally we start the HTTP server.
if (require.main === module) {
  const PORT = process.env.PORT || 8000;
  const server = app.listen(PORT, () => {
    console.log(`App running running on port ${PORT}`);
  });

  // Handle rejection outside express
  process.on('unhandledRejection', (err) => {
    console.error(`UnhandledRejection Errors: ${err.name} | ${err.message}`);
    server.close(() => {
      console.error(`Shutting down....`);
      process.exit(1);
    });
  });
}

module.exports = app;
