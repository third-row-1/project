const mongoose = require("mongoose");
const { Schema } = mongoose;
const PRODUCT_CATEGORIES = [
  "פירות וירקות",
  "מוצרי חלב וביצים",
  "בשר, עופות, דגים וקפואים",
  "לחם ומאפים",
  "חטיפים וממתקים",
  "מזווה ומוצרי בסיס",
  "משקאות ויין",
  "תבלינים ופיצוחים",
  "ניקיון וכביסה",
  "כלי בית ומכשירי כתיבה",
  "פארם, טיפוח ותינוקות",
  "חיות מחמד",
  "שונות",
];
const PRODUCT_UNITS = ["ק״ג", "גרם", "ליטר", "מ״ל", "יחידה", "מארז"];
const measureOptionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true },
  },
  { _id: false }
);
const unitOptionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      enum: PRODUCT_UNITS,
    },
    value: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const packageSizeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true, min: 0.01 },
  },
  { _id: false }
);
const productSchema = new Schema({
  productName: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: PRODUCT_CATEGORIES,
  },

  aliases: { type: [String], default: [] },
  unit: {
    type: [unitOptionSchema],
    default: [],
  },

  packageSizes: {
    type: [packageSizeSchema],
    default: [],
  },
});

productSchema.index(
  { productName: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);
module.exports = mongoose.model("Product", productSchema, "products");

module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
module.exports.PRODUCT_UNITS = PRODUCT_UNITS;