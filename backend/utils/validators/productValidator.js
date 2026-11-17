const slugify = require('slugify');
const { check, body } = require('express-validator');
const validatorMiddleware = require('../../middlewares/validatorMiddleware');
const Category = require('../../models/categoryModel');
const SubCategory = require('../../models/subCategoryModel');

exports.createProductValidator = [
  check('title')
    .isLength({ min: 3 })
    .withMessage('must be at least 3 chars')
    .notEmpty()
    .withMessage('Product required')
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check('description')
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ min: 20 })
    .withMessage('Too short description')
    .isLength({ max: 2000 })
    .withMessage('Too long description'),
  check('quantity')
    .notEmpty()
    .withMessage('Product quantity is required')
    .isInt({ min: 0 })
    .withMessage('Product quantity must be a non-negative integer'),
  check('sold')
    .optional()
    .isNumeric()
    .withMessage('Product sold must be a number'),
  check('price')
    .notEmpty()
    .withMessage('Product price is required')
    .isFloat({ min: 0, max: 200000 })
    .withMessage('Product price must be a number between 0 and 200000')
    .toFloat(),
  check('priceAfterDiscount')
    .optional()
    .isNumeric()
    .withMessage('Product priceAfterDiscount must be a number')
    .toFloat()
    .custom((value, { req }) => {
      if (req.body.price <= value) {
        throw new Error('priceAfterDiscount must be lower than price');
      }
      return true;
    }),

  check('colors')
    .optional()
    .isArray()
    .withMessage('availableColors should be array of string'),
  check('imageCover').optional(),
  check('images')
    .optional()
    .isArray()
    .withMessage('images should be array of string'),
  check('category')
    .notEmpty()
    .withMessage('Product must be belong to a category')
    .isUUID()
    .withMessage('Invalid ID format')
    .custom(async (categoryId) => {
      const category = await Category.findById(categoryId);
      if (!category) {
        return Promise.reject(
          new Error(`No category for this id: ${categoryId}`)
        );
      }
    }),

  check('subcategories')
    .optional()
    .isArray()
    .withMessage('subcategories should be array of ids')
    .custom(async (subcategoriesIds, { req }) => {
      const subs = await SubCategory.findByIds(subcategoriesIds);
      if (subs.length !== subcategoriesIds.length) {
        return Promise.reject(new Error(`Invalid subcategories Ids`));
      }
      // all subcategories must belong to the product's category
      const belongs = subs.every(
        (s) => s.category === req.body.category
      );
      if (!belongs) {
        return Promise.reject(
          new Error(`subcategories not belong to category`)
        );
      }
    }),

  check('brand').optional().isUUID().withMessage('Invalid ID format'),
  check('ratingsAverage')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage('Rating must be between 1.0 and 5.0'),
  check('ratingsQuantity')
    .optional()
    .isNumeric()
    .withMessage('ratingsQuantity must be a number'),

  validatorMiddleware,
];

exports.getProductValidator = [
  check('id').isUUID().withMessage('Invalid ID format'),
  validatorMiddleware,
];

exports.updateProductValidator = [
  check('id').isUUID().withMessage('Invalid ID format'),
  body('title')
    .optional()
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check('quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Product quantity must be a non-negative integer'),
  check('price')
    .optional()
    .isFloat({ min: 0, max: 200000 })
    .withMessage('Product price must be a number between 0 and 200000')
    .toFloat(),
  check('priceAfterDiscount')
    .optional()
    .isNumeric()
    .withMessage('Product priceAfterDiscount must be a number')
    .toFloat(),
  validatorMiddleware,
];

exports.deleteProductValidator = [
  check('id').isUUID().withMessage('Invalid ID format'),
  validatorMiddleware,
];
