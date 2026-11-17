const crypto = require('crypto');

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/apiError');
const sendEmail = require('../utils/sendEmail');
const createToken = require('../utils/createToken');
const User = require('../models/userModel');

// @desc    Signup
// @route   POST /api/v1/auth/signup
// @access  Public
exports.signup = asyncHandler(async (req, res, next) => {
  // 1- Check email is not taken (friendly error instead of raw DB error)
  const existing = await User.findByEmail(req.body.email);
  if (existing) {
    return next(new ApiError('This email is already registered', 400));
  }

  // 2- Create user (password hashed explicitly)
  const hashed = await bcrypt.hash(req.body.password, 12);
  const user = await User.create(
    { name: req.body.name, email: req.body.email, slug: slugify(req.body.name) },
    hashed
  );

  // 3- Generate token
  const token = createToken(user._id);

  res.status(201).json({ data: user, token });
});

// @desc    Login
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  // 1) check if user exist & check if password is correct
  const user = await User.findByEmail(req.body.email);
  const storedHash = user ? user.password : DUMMY_HASH;

  const passwordOk = await bcrypt.compare(req.body.password, storedHash);

  if (!user || !passwordOk) {
    // Same message + similar timing whether email or password was wrong
    return next(new ApiError('Incorrect email or password', 401));
  }

  // 2) generate token
  const token = createToken(user.id);

  // 3) send response to client side (never include password hash)
  const { password, ...safeUser } = user;
  res.status(200).json({ data: safeUser, token });
});

// Constant-time-ish dummy hash so login timing doesn't reveal
// whether an email exists when the user is not found.
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO7ZBpFqZN2ACbB2CwJ0uXjOC1cPFUNJe';

// @desc   make sure the user is logged in
exports.protect = asyncHandler(async (req, res, next) => {
  // 1) Check if token exist, if exist get
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return next(
      new ApiError(
        'You are not login, Please login to get access this route',
        401
      )
    );
  }

  // 2) Verify token (no change happens, expired token)
  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

  // 3) Check if user exists
  const currentUser = await User.findById(decoded.userId);
  if (!currentUser) {
    return next(
      new ApiError(
        'The user that belong to this token does no longer exist',
        401
      )
    );
  }

  // 4) Check if user deactivated his account
  if (!currentUser.active) {
    return next(new ApiError('This account has been deactivated', 401));
  }

  // 5) Check if user change his password after token created
  if (currentUser.passwordChangedAt) {
    const passChangedTimestamp = parseInt(
      new Date(currentUser.passwordChangedAt).getTime() / 1000,
      10
    );
    // Password changed after token created (Error)
    if (passChangedTimestamp > decoded.iat) {
      return next(
        new ApiError(
          'User recently changed his password. please login again..',
          401
        )
      );
    }
  }

  req.user = currentUser;
  next();
});

// @desc    Authorization (User Permissions)
// ["admin", "manager"]
exports.allowedTo = (...roles) =>
  asyncHandler(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError('You are not allowed to access this route', 403)
      );
    }
    next();
  });

// @desc    Forgot password
// @route   POST /api/v1/auth/forgotPassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  // 1) Get user by email
  const user = await User.findByEmail(req.body.email);
  if (!user) {
    return next(
      new ApiError(`There is no user with that email ${req.body.email}`, 404)
    );
  }
  // 2) If user exist, Generate hash reset random 6 digits and save it in db
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedResetCode = crypto
    .createHash('sha256')
    .update(resetCode)
    .digest('hex');

  // Save hashed password reset code into db (expires in 10 min)
  await User.rawUpdate(user.id, {
    password_reset_code: hashedResetCode,
    password_reset_expires: new Date(Date.now() + 10 * 60 * 1000),
    password_reset_verified: false,
  });

  // 3) Send the reset code via email
  const message = `Hi ${user.name},\n We received a request to reset the password on your Laresa Account. \n ${resetCode} \n Enter this code to complete the reset. \n Thanks for helping us keep your account secure.\n The Laresa Team`;
  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset code (valid for 10 min)',
      message,
    });
  } catch (err) {
    await User.rawUpdate(user.id, {
      password_reset_code: null,
      password_reset_expires: null,
      password_reset_verified: false,
    });
    return next(new ApiError('There is an error in sending email', 500));
  }

  res
    .status(200)
    .json({ status: 'Success', message: 'Reset code sent to email' });
});

// @desc    Verify password reset code
// @route   POST /api/v1/auth/verifyResetCode
// @access  Public
exports.verifyPassResetCode = asyncHandler(async (req, res, next) => {
  // 1) Get user based on reset code
  const hashedResetCode = crypto
    .createHash('sha256')
    .update(req.body.resetCode)
    .digest('hex');

  const { query } = require('../db/pool');
  const { rows } = await query(
    `SELECT * FROM users
     WHERE password_reset_code = $1 AND password_reset_expires > NOW()`,
    [hashedResetCode]
  );
  const user = rows[0];
  if (!user) {
    return next(new ApiError('Reset code invalid or expired', 400));
  }

  // 2) Reset code valid
  await User.rawUpdate(user.id, { password_reset_verified: true });

  res.status(200).json({
    status: 'Success',
  });
});

// @desc    Reset password
// @route   PUT /api/v1/auth/resetPassword
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
  // 1) Get user based on email
  const user = await User.findByEmail(req.body.email);
  if (!user) {
    return next(
      new ApiError(`There is no user with email ${req.body.email}`, 404)
    );
  }

  // 2) Check if reset code verified
  if (!user.password_reset_verified) {
    return next(new ApiError('Reset code not verified', 400));
  }

  const hashed = await bcrypt.hash(req.body.newPassword, 12);
  await User.rawUpdate(user.id, {
    password: hashed,
    password_changed_at: new Date(),
    password_reset_code: null,
    password_reset_expires: null,
    password_reset_verified: false,
  });

  // 3) if everything is ok, generate token
  const token = createToken(user.id);
  res.status(200).json({ token });
});
