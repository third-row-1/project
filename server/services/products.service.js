const Product = require('../models/product.model.js');

function listProducts({ q = '', category = '' } = {}) {
  const filter = {};

  if (q) {
    const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const search = new RegExp(escapedQuery, 'i');

    filter.$or = [{ productName: search }, { aliases: search }];
  }

  if (category) {
    filter.category = category;
  }

  return Product.find(filter).sort({ productName: 1 }).exec();
}

function findProductById(productId) {
  return Product.findById(productId).exec();
}

function createProduct(productData) {
  return Product.create(productData);
}

module.exports = { listProducts, findProductById, createProduct,   };