const Product = require('../models/product.model.js');

function listProducts() {
  return Product.find().sort({ productName: 1 }).exec();
}

function findProductById(productId) {
  return Product.findById(productId).exec();
}
module.exports = { listProducts, findProductById };