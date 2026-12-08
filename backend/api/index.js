// Vercel serverless entry: every request is rewritten here (see vercel.json)
// and handled by the same Express app that `npm run start` serves locally.
module.exports = require('../server');
