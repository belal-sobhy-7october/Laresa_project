const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/apiError');
const { query } = require('../db/pool');

// @desc    Add address to user addresses list
// @route   POST /api/v1/addresses
// @access  Protected/User
exports.addAddress = asyncHandler(async (req, res, next) => {
  const { rows } = await query(
    `INSERT INTO addresses (user_id, alias, details, phone, city, postal_code)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
      req.user._id,
      req.body.alias || null,
      req.body.details || null,
      req.body.phone || null,
      req.body.city || null,
      req.body.postalCode || null,
    ]
  );

  const address = {
    _id: rows[0].id,
    id: rows[0].id,
    alias: rows[0].alias,
    details: rows[0].details,
    phone: rows[0].phone,
    city: rows[0].city,
    postalCode: rows[0].postal_code,
  };

  res.status(200).json({
    status: 'success',
    message: 'Address added successfully.',
    data: [address],
  });
});

// @desc    Remove address from user addresses list
// @route   DELETE /api/v1/addresses/:addressId
// @access  Protected/User
exports.removeAddress = asyncHandler(async (req, res, next) => {
  const { rows } = await query(
    `DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id`,
    [req.params.addressId, req.user._id]
  );

  if (!rows[0]) {
    return next(new ApiError(`No address for this id ${req.params.addressId}`, 404));
  }

  const { rows: remaining } = await query(
    `SELECT * FROM addresses WHERE user_id = $1 ORDER BY created_at ASC`,
    [req.user._id]
  );

  res.status(200).json({
    status: 'success',
    message: 'Address removed successfully.',
    data: remaining.map((a) => ({
      _id: a.id,
      id: a.id,
      alias: a.alias,
      details: a.details,
      phone: a.phone,
      city: a.city,
      postalCode: a.postal_code,
    })),
  });
});

// @desc    Get logged user addresses list
// @route   GET /api/v1/addresses
// @access  Protected/User
exports.getLoggedUserAddresses = asyncHandler(async (req, res, next) => {
  const { rows } = await query(
    `SELECT * FROM addresses WHERE user_id = $1 ORDER BY created_at ASC`,
    [req.user._id]
  );

  res.status(200).json({
    status: 'success',
    results: rows.length,
    data: rows.map((a) => ({
      _id: a.id,
      id: a.id,
      alias: a.alias,
      details: a.details,
      phone: a.phone,
      city: a.city,
      postalCode: a.postal_code,
    })),
  });
});
