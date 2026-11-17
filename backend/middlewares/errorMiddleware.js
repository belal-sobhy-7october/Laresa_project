const ApiError = require('../utils/apiError');

const sendErrorForDev = (err, res) =>
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });

const sendErrorForProd = (err, res) =>
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
  });

const handleJwtInvalidSignature = () =>
  new ApiError('Invalid token, please login again..', 401);

const handleJwtExpired = () =>
  new ApiError('Expired token, please login again..', 401);

/** PostgreSQL unique violation (e.g. category name already exists) */
const handleDuplicateKey = (err) => {
  let field = 'field';
  if (err.detail) {
    // e.g. Key (name)=(X) already exists.
    const match = err.detail.match(/Key \(([^)]+)\)/);
    if (match) field = match[1];
  }
  return new ApiError(`Duplicate value for: ${field}. Use a different value.`, 400);
};

/** Invalid UUID passed as :id */
const handleInvalidTextRepresentation = () =>
  new ApiError('Invalid id format', 400);

/** Foreign key violation */
const handleForeignKeyViolation = () =>
  new ApiError('Cannot perform this operation: related data exists', 400);

/** Deadlock / serialization — retriable */
const handleDeadlock = () =>
  new ApiError('Request conflicted with another operation, please retry', 409);

const globalError = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || (err.statusCode < 500 ? 'fail' : 'error');

  // PostgreSQL error codes
  if (err.code === '23505') err = handleDuplicateKey(err);       // unique_violation
  if (err.code === '23503') err = handleForeignKeyViolation();  // foreign_key_violation
  if (err.code === '22P02') err = handleInvalidTextRepresentation(); // invalid uuid/text
  if (err.code === '40P01' || err.code === '40001') err = handleDeadlock();

  // JWT errors
  if (err.name === 'JsonWebTokenError') err = handleJwtInvalidSignature();
  if (err.name === 'TokenExpiredError') err = handleJwtExpired();

  // Unexpected DB errors must not leak internals in production
  if (err.statusCode >= 500 && process.env.NODE_ENV !== 'development') {
    console.error(`Unexpected error: ${err.message}`);
    err = new ApiError('Something went wrong, please try again later', 500);
  }

  if (process.env.NODE_ENV === 'development') {
    sendErrorForDev(err, res);
  } else {
    sendErrorForProd(err, res);
  }
};

module.exports = globalError;
