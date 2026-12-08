const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/apiError');
const Product = require('../models/productModel');
const Coupon = require('../models/couponModel');
const Cart = require('../models/cartModel');

// @desc    Add product to cart
// @route   POST /api/v1/cart
// @access  Private/User
exports.addProductToCart = asyncHandler(async (req, res, next) => {
  const { productId, color, quantity } = req.body;

  // Validate product exists (and get its price — never trust client price)
  const product = await Product.findById(productId);
  if (!product) {
    return next(new ApiError(`There is no product with id ${productId}`, 404));
  }

  // Respect stock when a quantity is given
  const qty = Number(quantity);
  if (quantity !== undefined && (!Number.isInteger(qty) || qty < 1)) {
    return next(new ApiError('quantity must be a positive integer', 400));
  }
  const safeQty = Math.min(qty || 1, product.quantity, 100);

  const cart = await Cart.addItem(
    req.user._id,
    productId,
    color || null,
    product.priceAfterDiscount ?? product.price,
    safeQty
  );

  res.status(200).json({
    status: 'success',
    message: 'Product added to cart successfully',
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

// @desc    Get logged user cart
// @route   GET /api/v1/cart
// @access  Private/User
exports.getLoggedUserCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findByUser(req.user._id);

  // A user without a cart simply has an empty cart — not an error.
  if (!cart) {
    return res.status(200).json({ status: 'success', numOfCartItems: 0, data: null });
  }

  res.status(200).json({
    status: 'success',
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

// @desc    Remove specific cart item
// @route   DELETE /api/v1/cart/:itemId
// @access  Private/User
exports.removeSpecificCartItem = asyncHandler(async (req, res, next) => {
  const cart = await Cart.removeItem(req.user._id, req.params.itemId);

  if (!cart) {
    return next(
      new ApiError(`there is no item for this id :${req.params.itemId}`, 404)
    );
  }

  res.status(200).json({
    status: 'success',
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

// @desc    clear logged user cart
// @route   DELETE /api/v1/cart
// @access  Private/User
exports.clearCart = asyncHandler(async (req, res, next) => {
  await Cart.clear(req.user._id);
  res.status(204).send();
});

// @desc    Update specific cart item quantity
// @route   PUT /api/v1/cart/:itemId
// @access  Private/User
exports.updateCartItemQuantity = asyncHandler(async (req, res, next) => {
  const { quantity } = req.body;

  if (!Number.isInteger(quantity) || quantity < 1) {
    return next(new ApiError('quantity must be a positive integer', 400));
  }

  const cart = await Cart.updateItemQuantity(req.user._id, req.params.itemId, quantity);

  res.status(200).json({
    status: 'success',
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

// @desc    Apply coupon on logged user cart
// @route   PUT /api/v1/cart/applyCoupon
// @access  Private/User
exports.applyCoupon = asyncHandler(async (req, res, next) => {
  // 1) Get valid (non-expired) coupon by name
  const coupon = await Coupon.findValidByName((req.body.coupon || '').trim());
  if (!coupon) {
    return next(new ApiError(`Coupon is invalid or expired`, 400));
  }

  // 2) Apply to logged user cart
  const cart = await Cart.applyDiscount(req.user._id, coupon.discount);
  if (!cart) {
    return next(new ApiError(`There is no cart for this user id : ${req.user._id}`, 404));
  }

  res.status(200).json({
    status: 'success',
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});
