const mongoose = require('mongoose');
const { Schema } = mongoose;

const measureOptionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true },
  },
  { _id: false }
);

const productSchema = new Schema({
  productName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  aliases: { type: [String], default: [] },
  unit: { type: [measureOptionSchema], default: [] },
  packageSizes: { type: [measureOptionSchema], default: [] },
});

productSchema.index(
  { productName: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

module.exports = mongoose.model('Product', productSchema, 'products');