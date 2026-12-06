const Product = require('../models/product.model.js');

function listProducts() {
  return Product.find().sort({ productName: 1 }).exec();
}

module.exports = { listProducts };