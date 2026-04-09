const mongoose = require('mongoose');

const dbConnection = () => {
  const uri = (process.env.DB_URI || '').trim();
  if (!uri) {
    console.error('Database Error: DB_URI is missing in config.env');
    process.exit(1);
  }
  mongoose
    .connect(uri)
    .then((conn) => {
      console.log(`Database Connected: ${conn.connection.host}`);
    })
    .catch((err) => {
      console.error(`Database Error: ${err.message}`);
      process.exit(1);
    });
};

module.exports = dbConnection;
