const { listProducts, findProductById } = require('../services/products.service.js');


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

async function getProducts(req, res, next) {
  try {
    const products = await listProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
}

module.exports = { getProducts, getProductById };