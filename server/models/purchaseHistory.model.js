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

const purchaseHistorySchema = new Schema({
  _id: { type: purchaseHistoryIdSchema, required: true },
  previousQuantity: { type: Number, required: true },
  previousDate: { type: Date, required: true },
  consumptionRate: { type: [Number], default: [] },
  timeIntervals: { type: [Number], default: [] },
  quantityToPropose: Number,
  dateToPropose: Date,
});

module.exports = mongoose.model(
  'PurchaseHistory',
  purchaseHistorySchema,
  'purchases_history'
);