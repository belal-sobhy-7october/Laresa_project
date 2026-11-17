const { check } = require('express-validator');
const validatorMiddleware = require('../../middlewares/validatorMiddleware');
const Review = require('../../models/reviewModel');

exports.createReviewValidator = [
  check('title').optional().isLength({ max: 200 }).withMessage('Too long review title'),
  check('ratings')
    .notEmpty()
    .withMessage('ratings value required')
    .isFloat({ min: 1, max: 5 })
    .withMessage('Ratings value must be between 1 to 5'),
  check('user').isUUID().withMessage('Invalid Review id format'),
  check('product')
    .isUUID()
    .withMessage('Invalid Review id format')
    .custom(async (val, { req }) => {
      // Check if logged user created a review before
      const review = await Review.findOneByUserProduct(req.user._id, req.body.product);
      if (review) {
        return Promise.reject(
          new Error('You already created a review before')
        );
      }
    }),
  validatorMiddleware,
];

exports.getReviewValidator = [
  check('id').isUUID().withMessage('Invalid Review id format'),
  validatorMiddleware,
];

exports.updateReviewValidator = [
  check('id')
    .isUUID()
    .withMessage('Invalid Review id format')
    .custom(async (val, { req }) => {
      // Check review ownership before update
      const review = await Review.findById(val);
      if (!review) {
        return Promise.reject(new Error(`There is no review with id ${val}`));
      }

      if (review.user._id !== req.user._id) {
        return Promise.reject(
          new Error(`Your are not allowed to perform this action`)
        );
      }
    }),
  validatorMiddleware,
];

exports.deleteReviewValidator = [
  check('id')
    .isUUID()
    .withMessage('Invalid Review id format')
    .custom(async (val, { req }) => {
      // Check review ownership before delete (admins/managers bypass)
      if (req.user.role === 'user') {
        const review = await Review.findById(val);
        if (!review) {
          return Promise.reject(
            new Error(`There is no review with id ${val}`)
          );
        }
        if (review.user._id !== req.user._id) {
          return Promise.reject(
            new Error(`Your are not allowed to perform this action`)
          );
        }
      }
    }),
  validatorMiddleware,
];
