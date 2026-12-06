const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  category: { type: String, required: true },
  unit: { type: String, required: true },
  aliases: { type: [String], default: [] },
  size: Number,
});

module.exports = mongoose.model('Product', productSchema, 'products');