const { listProducts } = require('../services/products.service.js');

async function getProducts(req, res, next) {
  try {
    const products = await listProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
}

module.exports = { getProducts };