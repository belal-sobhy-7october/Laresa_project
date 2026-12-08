const { Pool } = require('pg');

let pool = null;

const resolveConnectionString = () =>
  (process.env.DATABASE_URL || process.env.DB_URI || '').trim();

const isLocal = (cs) => /localhost|127\.0\.0\.1/.test(cs);

/** Create (once) the pg Pool. Auto-SSL for Supabase/remote hosts. */
const connect = () => {
  if (pool) return pool;

  const cs = resolveConnectionString();
  if (!cs) {
    console.error('Database Error: DATABASE_URL is missing in config.env');
    if (process.env.VERCEL) throw new Error('DATABASE_URL is not set');
    process.exit(1);
  }

  const isSupabasePooler = /\.pooler\.supabase\.(com|co)/i.test(cs);

  pool = new Pool({
    connectionString: cs,
    // Serverless functions each hold their own pool: keep it small there and
    // point DATABASE_URL at Supabase's transaction pooler (port 6543).
    max: Number(process.env.PG_POOL_MAX) || (process.env.VERCEL ? 3 : 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 15_000,
    // Supabase requires SSL; local postgres does not.
    ssl: isLocal(cs) ? undefined : { rejectUnauthorized: false },
    // On Supabase "Session/Transaction pooler" the startup parameters differ
    // (Supavisor). Passing the application_name is harmless locally.
    application_name: isSupabasePooler ? 'laresa-api' : undefined,
  });

  return pool;
};

/** Test the connection; exits the process on failure. */
const checkConnection = async () => {
  const p = connect();
  try {
    const { rows } = await p.query('SELECT inet_server_addr()::text AS host, version() AS v');
    console.log('Database Connected: PostgreSQL ready');
    return rows[0];
  } catch (err) {
    console.error(`Database Error: ${err.message}`);
    process.exit(1);
  }
};

/**
 * Run queries inside a transaction.
 * `run` receives a client with .query; commits on success, rolls back on error.
 */
const withTransaction = async (run) => {
  const client = await connect().connect();
  try {
    await client.query('BEGIN');
    const result = await run(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

/** Parameterized query (never string-concatenate user input). */
const query = (text, params) => connect().query(text, params);

process.on('SIGINT', () => {
  if (pool) pool.end();
});

/** Get the pool, connecting on first use. */
const getPool = () => pool || connect();

module.exports = { connect, checkConnection, query, withTransaction, getPool };
