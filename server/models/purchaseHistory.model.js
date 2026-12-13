const mongoose = require('mongoose');
const { Schema } = mongoose;

const purchaseHistorySchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  householdId: {
    type: Schema.Types.ObjectId,
    ref: 'Household',
    required: true,
  },
  previousQuantity: { type: Number, required: true },
  previousDate: { type: Date, required: true },
  consumptionRate: { type: [Number], default: [] },
  timeIntervals: { type: [Number], default: [] },
  quantityToPropose: Number,
  dateToPropose: Date,
});

purchaseHistorySchema.index(
  { householdId: 1, productId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  'PurchaseHistory',
  purchaseHistorySchema,
  'purchases_history'
);