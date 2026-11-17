const { connect, checkConnection } = require('../db/pool');

/**
 * Initialize the PostgreSQL connection pool.
 * Works locally and with Supabase (SSL is auto-enabled for remote hosts).
 * Schema is applied separately with `npm run migrate`.
 */
const dbConnection = async () => {
  connect();
  await checkConnection();
};

module.exports = dbConnection;
