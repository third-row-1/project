const {
  listProducts,
  findProductById,
  createProduct,
} = require('../services/products.service');


async function getProducts(req, res, next) {
  try {
    const products = await listProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
}




async function getProductById(req, res, next) {
  try {
    const { productId } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(productId)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const product = await findProductById(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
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
    return res.status(400).json({ message: 'Invalid product data.' });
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
      return res.status(409).json({ message: 'Product already exists.' });
    }

    return next(error);
  }
}

module.exports = { getProducts, getProductById, postProduct };