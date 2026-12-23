const { AppError } = require('../middleware/error.middleware.js');
const {
  listProducts,
  findProductById,
  createProduct,
} = require('../services/products.service');
const { PRODUCT_CATEGORIES,PRODUCT_UNITS } = require('../models/product.model.js');

function getProductUnits(req, res) {
  return res.json(PRODUCT_UNITS);
}
function getProductCategories(req, res) {
  return res.json(PRODUCT_CATEGORIES);
}

async function getProducts(req, res, next) {
  try {
    const { q = '', category = '' } = req.query;

    if (typeof q !== 'string' || typeof category !== 'string') {
      throw new AppError(
        'q and category must be strings.',
        400,
        'INVALID_PRODUCT_FILTER'
      );
    }

    const products = await listProducts({
      q: q.trim(),
      category: category.trim(),
    });

    return res.json(products);
  } catch (error) {
    return next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const { productId } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(productId)) {
      return next(new AppError('Invalid product ID.', 400, 'INVALID_ID'));
    }

    const product = await findProductById(productId);

    if (!product) {
    return next(new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND'));
    }

    return res.json(product);
  } catch (error) {
    next(error);
  }
}

function isValidMeasure(option) {
  return (
    option &&
    typeof option.name === 'string' &&
    option.name.trim().length > 0 &&
    Number.isFinite(option.value) &&
    option.value > 0
  );
}

async function postProduct(req, res, next) {
  const {
    productName,
    category,
    unit,
    aliases = [],
    packageSizes = [],
  } = req.body ?? {};

  if (
    typeof productName !== 'string' ||
    !productName.trim() ||
    typeof category !== 'string' ||
    !category.trim() ||
    !Array.isArray(unit) ||
    unit.length === 0 ||
    !unit.every(isValidMeasure) ||
    !Array.isArray(aliases) ||
    !aliases.every((alias) => typeof alias === 'string' && alias.trim()) ||
    !Array.isArray(packageSizes) ||
    !packageSizes.every(isValidMeasure)
  ) {
    return next(new AppError('Invalid product data.', 400, 'INVALID_PRODUCT_DATA'));
  }

  try {
    const product = await createProduct({
      productName: productName.trim(),
      category: category.trim(),
      unit,
      aliases,
      packageSizes,
    });

    return res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.productName) {
      return next(new AppError('Product already exists.', 409, 'DUPLICATE_KEY'));
}

    return next(error);
  }
}

module.exports = { getProducts, getProductById, postProduct ,  getProductCategories,  getProductUnits,};