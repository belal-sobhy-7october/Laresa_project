const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', 'config.env') });
const { connect, getPool } = require('./pool');

/**
 * Applies db/schema.sql (idempotent) — safe for local Postgres & Supabase.
 */
const migrate = async () => {
  await connect();
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await getPool().query(sql);
  console.log('Migration applied: schema is up to date ✔');
};

if (require.main === module) {
  migrate()
    .then(() => getPool().end())
    .catch((err) => {
      console.error(`Migration failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = migrate;
