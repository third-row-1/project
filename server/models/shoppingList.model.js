const mongoose = require('mongoose');
const { Schema } = mongoose;


const ITEM_STATUSES = [
  'system_suggested',
  'user_suggested',
  'approved',
  'in_cart',
];

const selectedMeasureSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true },
  },
  { _id: false }
);

const shoppingListItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true, trim: true },
  checkedOutAt: { type: Date, default: null },
  //  status: {
  //   type: String,
  //   enum: ITEM_STATUSES,
  //   required: true,
  // },
  statuses: {
    type: [{ type: String, enum: ITEM_STATUSES, required: true }],
    default: undefined,
    validate: {
      validator: (value) => Array.isArray(value) && value.length > 0,
      message: 'Status history must contain at least one status.',
    },
  },
  suggester: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approver: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  quantity: { type: Number, min: 0, required: true },
  unit: { type: selectedMeasureSchema, required: true },
  packageSize: selectedMeasureSchema,
  notes: { type: String, default: '' },
  viewProduct: {
    type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    default: [],
  },
});

const shoppingListSchema = new Schema({
  name: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: ['current_week', 'previous_week', 'special'],
    required: true,
  },
  householdId: {
    type: Schema.Types.ObjectId,
    ref: 'Household',
    required: true,
  },
  date: { type: Date, default: Date.now },
  scheduledDate: { type: Date, default: null },
  items: { type: [shoppingListItemSchema], default: [] },
});


shoppingListSchema.index(
  { householdId: 1 },
  {
    unique: true,
    partialFilterExpression: { type: 'current_week' },
  }
);

module.exports = mongoose.model('ShoppingList', shoppingListSchema, 'shopping_list');