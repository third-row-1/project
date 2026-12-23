const mongoose = require('mongoose');
const { Schema } = mongoose;

const purchaseHistoryIdSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    householdId: {
      type: Schema.Types.ObjectId,
      ref: 'Household',
      required: true,
    },
  },
  { _id: false }
);

const purchaseMeasureSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true },
  },
  { _id: false }
);

const purchaseNoteSchema = new Schema(
  {
    text: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: {
      name: { type: String, required: true, trim: true },
      value: { type: Number, required: true },
    },
  },
  { _id: false }
);

const purchaseHistorySchema = new Schema({
  _id: { type: purchaseHistoryIdSchema, required: true },
  previousQuantity: { type: Number, required: true },
  previousDate: { type: Date, required: true },
  previousUnit: {
    type: purchaseMeasureSchema,
    default: null,
  },
  previousPackageSize: {
    type: purchaseMeasureSchema,
    default: null,
  },
  notes: { type: [purchaseNoteSchema], default: [] },
  consumptionRate: { type: [Number], default: [] },
  timeIntervals: { type: [Number], default: [] },
  quantityToPropose: Number,
  dateToPropose: Date,
  lastSuggestionProcessedAt: {
    type: Date,
    default: null,
  },
});

module.exports = mongoose.model(
  'PurchaseHistory',
  purchaseHistorySchema,
  'purchases_history'
);