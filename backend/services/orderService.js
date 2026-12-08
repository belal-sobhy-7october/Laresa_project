const asyncHandler = require('express-async-handler');
const factory = require('./handlersFactory');
const ApiError = require('../utils/apiError');
const { query } = require('../db/pool');

const Product = require('../models/productModel');
const Cart = require('../models/cartModel');
const Order = require('../models/orderModel');
const User = require('../models/userModel');

// Lazy stripe init — server must start even without Stripe keys configured.
let stripeClient = null;
const getStripe = () => {
  if (!stripeClient) {
    if (!process.env.STRIPE_SECRET) {
      throw new ApiError('Stripe is not configured (STRIPE_SECRET missing)', 500);
    }
    stripeClient = require('stripe')(process.env.STRIPE_SECRET);
  }
  return stripeClient;
};

// @desc    create cash order
// @route   POST /api/v1/orders/:cartId
// @access  Protected/User
exports.createCashOrder = asyncHandler(async (req, res, next) => {
  // app settings
  const taxPrice = 0;
  const shippingPrice = 0;

  // 1) Get cart depend on cartId (must belong to the logged user)
  const cart = await Cart.findById(req.params.cartId);
  if (!cart || cart.user !== req.user._id) {
    return next(
      new ApiError(`There is no such cart with id ${req.params.cartId}`, 404)
    );
  }
  if (!cart.cartItems.length) {
    return next(new ApiError('Cart is empty', 400));
  }

  // 2) Get order price depend on cart price "Check if coupon apply"
  const cartPrice = cart.totalPriceAfterDiscount ?? cart.totalCartPrice;
  const totalOrderPrice = cartPrice + taxPrice + shippingPrice;

  // 3) Create order + items, validate stock, decrement stock, clear cart — all atomic
  const { order } = await Order.createFromCart({
    userId: req.user._id,
    cartId: req.params.cartId,
    shippingAddress: req.body.shippingAddress || {},
    totalOrderPrice,
  });

  const created = await Order.findById(order.id);
  res.status(201).json({ status: 'success', data: created });
});

exports.filterOrderForLoggedUser = asyncHandler(async (req, res, next) => {
  if (req.user.role === 'user') req.filterObj = { user: req.user._id };
  next();
});

// @desc    Get all orders
// @route   GET /api/v1/orders
// @access  Protected/User-Admin-Manager
exports.findAllOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const filters = req.filterObj || {};
  const sort = req.query.sort;

  const documentsCount = await Order.count(filters);
  const data = await Order.findAll({ filters, sort, page, limit });

  const endIndex = page * limit;
  const pagination = {
    currentPage: page,
    limit,
    numberOfPages: Math.max(Math.ceil(documentsCount / limit), documentsCount > 0 ? 1 : 0),
  };
  if (endIndex < documentsCount) pagination.next = page + 1;
  if (page > 1) pagination.prev = page - 1;

  res.status(200).json({ results: data.length, paginationResult: pagination, data });
});

// @desc    Get specific order
// @route   GET /api/v1/orders/:id
// @access  Protected/User-Admin-Manager
exports.findSpecificOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(
      new ApiError(`There is no such a order with this id:${req.params.id}`, 404)
    );
  }
  // Users can only see their own orders
  if (req.user.role === 'user' && order.user._id !== req.user._id) {
    return next(new ApiError('You are not allowed to access this order', 403));
  }
  res.status(200).json({ data: order });
});

// @desc    Update order paid status to paid
// @route   PUT /api/v1/orders/:id/pay
// @access  Protected/Admin-Manager
exports.updateOrderToPaid = asyncHandler(async (req, res, next) => {
  const updatedOrder = await Order.updateStatus(req.params.id, { isPaid: true });
  if (!updatedOrder) {
    return next(
      new ApiError(
        `There is no such a order with this id:${req.params.id}`,
        404
      )
    );
  }
  res.status(200).json({ status: 'success', data: updatedOrder });
});

// @desc    Update order delivered status
// @route   PUT /api/v1/orders/:id/deliver
// @access  Protected/Admin-Manager
exports.updateOrderToDelivered = asyncHandler(async (req, res, next) => {
  const updatedOrder = await Order.updateStatus(req.params.id, {
    isDelivered: true,
  });
  if (!updatedOrder) {
    return next(
      new ApiError(
        `There is no such a order with this id:${req.params.id}`,
        404
      )
    );
  }
  res.status(200).json({ status: 'success', data: updatedOrder });
});

// @desc    Get checkout session from stripe and send it as response
// @route   GET /api/v1/orders/checkout-session/:cartId
// @access  Protected/User
exports.checkoutSession = asyncHandler(async (req, res, next) => {
  // app settings
  const taxPrice = 0;
  const shippingPrice = 0;

  // 1) Get cart depend on cartId
  const cart = await Cart.findById(req.params.cartId);
  if (!cart || cart.user !== req.user._id) {
    return next(
      new ApiError(`There is no such cart with id ${req.params.cartId}`, 404)
    );
  }
  if (!cart.cartItems.length) {
    return next(new ApiError('Cart is empty', 400));
  }

  // 2) Get order price depend on cart price "Check if coupon apply"
  const cartPrice = cart.totalPriceAfterDiscount ?? cart.totalCartPrice;
  const totalOrderPrice = cartPrice + taxPrice + shippingPrice;

  // 3) Create stripe checkout session
  const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const session = await getStripe().checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: 'egp',
          product_data: { name: `Laresa order — ${req.user.name}` },
          unit_amount: Math.round(totalOrderPrice * 100),
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    // Stripe must send the customer back to the storefront, not to the API host.
    success_url: `${frontendUrl}/orders`,
    cancel_url: `${frontendUrl}/cart`,
    customer_email: req.user.email,
    client_reference_id: req.params.cartId,
    metadata: {
      details: req.body.shippingAddress?.details || '',
      phone: req.body.shippingAddress?.phone || '',
      city: req.body.shippingAddress?.city || '',
      postalCode: req.body.shippingAddress?.postalCode || '',
    },
  });

  // 4) send session to response
  res.status(200).json({ status: 'success', session });
});

const createCardOrder = async (session) => {
  const cartId = session.client_reference_id;
  const shippingAddress = session.metadata || {};
  const orderPrice = session.amount_total / 100;

  const { rows } = await query(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1)`,
    [session.customer_email]
  );
  const user = rows[0];
  if (!user || !cartId) return;

  await Order.createFromStripe({
    userId: user.id,
    cartId,
    shippingAddress,
    totalOrderPrice: orderPrice,
  });
};

// @desc    This webhook will run when stripe payment success paid
// @route   POST /webhook-checkout
// @access  Public (verified by Stripe signature)
exports.webhookCheckout = asyncHandler(async (req, res, next) => {
  const sig = req.headers['stripe-signature'];

  let event;

  try {
    event = getStripe().webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    // Create order (errors are logged, never crash the webhook)
    try {
      await createCardOrder(event.data.object);
    } catch (err) {
      console.error(`Stripe webhook order error: ${err.message}`);
    }
  }

  res.status(200).json({ received: true });
});
