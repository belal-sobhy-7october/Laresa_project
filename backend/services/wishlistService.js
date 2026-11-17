const asyncHandler = require('express-async-handler');
const { query } = require('../db/pool');
const { mapProduct, attachProductRelations } = require('../db/serializers');

// @desc    Add product to wishlist
// @route   POST /api/v1/wishlist
// @access  Protected/User
exports.addProductToWishlist = asyncHandler(async (req, res, next) => {
  // ON CONFLICT DO NOTHING = $addToSet semantics
  const { rows } = await query(
    `INSERT INTO wishlist (user_id, product_id) VALUES ($1, $2)
     ON CONFLICT (user_id, product_id) DO NOTHING
     RETURNING product_id`,
    [req.user._id, req.body.productId]
  );

  res.status(200).json({
    status: 'success',
    message: 'Product added successfully to your wishlist.',
    data: rows.map((r) => r.product_id),
  });
});

// @desc    Remove product from wishlist
// @route   DELETE /api/v1/wishlist/:productId
// @access  Protected/User
exports.removeProductFromWishlist = asyncHandler(async (req, res, next) => {
  const { rows } = await query(
    `DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2 RETURNING product_id`,
    [req.user._id, req.params.productId]
  );

  res.status(200).json({
    status: 'success',
    message: 'Product removed successfully from your wishlist.',
    data: rows.map((r) => r.product_id),
  });
});

// @desc    Get logged user wishlist (with full product data)
// @route   GET /api/v1/wishlist
// @access  Protected/User
exports.getLoggedUserWishlist = asyncHandler(async (req, res, next) => {
  const { rows } = await query(
    `SELECT p.* FROM wishlist w
     JOIN products p ON p.id = w.product_id
     WHERE w.user_id = $1
     ORDER BY w.created_at DESC`,
    [req.user._id]
  );

  const products = await attachProductRelations(rows.map(mapProduct));

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: products,
  });
});
