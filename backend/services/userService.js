const asyncHandler = require('express-async-handler');
const { randomUUID: uuidv4 } = require('crypto');
const sharp = require('sharp');
const { saveImage } = require('../utils/imageStorage');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

const factory = require('./handlersFactory');
const ApiError = require('../utils/apiError');
const { uploadSingleImage } = require('../middlewares/uploadImageMiddleware');
const createToken = require('../utils/createToken');
const User = require('../models/userModel');

// Upload single image
exports.uploadUserImage = uploadSingleImage('profileImg');

// Image processing
exports.resizeImage = asyncHandler(async (req, res, next) => {
  const filename = `user-${uuidv4()}-${Date.now()}.jpeg`;

  if (req.file) {
    const stored = await sharp(req.file.buffer)
      .resize(600, 600)
      .toFormat('jpeg')
      .jpeg({ quality: 95 })
      .toBuffer()
      .then((buf) => saveImage(buf, 'users', filename));

    // Save image into our db
    req.body.profileImg = stored;
  }

  next();
});

// @desc    Get list of users
// @route   GET /api/v1/users
// @access  Private/Admin
exports.getUsers = factory.getAll(User);

// @desc    Get specific user by id
// @route   GET /api/v1/users/:id
// @access  Private/Admin
exports.getUser = factory.getOne(User);

// @desc    Create user
// @route   POST  /api/v1/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
  const existing = await User.findByEmail(req.body.email);
  if (existing) {
    return next(new ApiError('This email is already registered', 400));
  }
  const hashed = await bcrypt.hash(req.body.password, 12);
  const user = await User.create(
    {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      profileImg: req.body.profileImg,
      role: req.body.role,
      slug: slugify(req.body.name || ''),
    },
    hashed
  );
  res.status(201).json({ data: user });
});

// @desc    Update specific user
// @route   PUT /api/v1/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
  const document = await User.updateById(req.params.id, {
    name: req.body.name,
    slug: req.body.slug,
    phone: req.body.phone,
    email: req.body.email,
    profileImg: req.body.profileImg,
    role: req.body.role,
  });

  if (!document) {
    return next(new ApiError(`No document for this id ${req.params.id}`, 404));
  }
  res.status(200).json({ data: document });
});

exports.changeUserPassword = asyncHandler(async (req, res, next) => {
  const document = await User.rawUpdate(req.params.id, {
    password: await bcrypt.hash(req.body.password, 12),
    password_changed_at: new Date(),
  });

  if (!document) {
    return next(new ApiError(`No document for this id ${req.params.id}`, 404));
  }
  res.status(200).json({ data: document });
});

// @desc    Delete specific user
// @route   DELETE /api/v1/users/:id
// @access  Private/Admin
exports.deleteUser = factory.deleteOne(User);

// @desc    Get Logged user data
// @route   GET /api/v1/users/getMe
// @access  Private/Protect
exports.getLoggedUserData = asyncHandler(async (req, res, next) => {
  req.params.id = req.user._id;
  next();
});

// @desc    Update logged user password
// @route   PUT /api/v1/users/changeMyPassword
// @access  Private/Protect
exports.updateLoggedUserPassword = asyncHandler(async (req, res, next) => {
  // 1) Update user password based user payload (req.user._id)
  const user = await User.rawUpdate(req.user._id, {
    password: await bcrypt.hash(req.body.password, 12),
    password_changed_at: new Date(),
  });

  // 2) Generate token
  const token = createToken(user._id);

  res.status(200).json({ data: user, token });
});

// @desc    Update logged user data (without password, role)
// @route   PUT /api/v1/users/updateMe
// @access  Private/Protect
exports.updateLoggedUserData = asyncHandler(async (req, res, next) => {
  if (req.body.email) {
    const taken = await User.findByEmail(req.body.email);
    if (taken && taken.id !== req.user._id) {
      return next(new ApiError('This email is already registered', 400));
    }
  }
  const updatedUser = await User.updateById(req.user._id, {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
  });

  res.status(200).json({ data: updatedUser });
});

// @desc    Deactivate logged user
// @route   DELETE /api/v1/users/deleteMe
// @access  Private/Protect
exports.deleteLoggedUserData = asyncHandler(async (req, res, next) => {
  await User.rawUpdate(req.user._id, { active: false });

  res.status(204).json({ status: 'Success' });
});
