const mongoose = require('mongoose');
const Household = require('../models/household.model.js');
const Product = require('../models/product.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const { AppError } = require('../middleware/error.middleware.js');

async function addItemToList({
  listId,
  userId,
  householdList = [],
  productId,
  quantity,
  unit,
  notes,
}) {
  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError('Invalid list ID.', 400, 'INVALID_LIST_ID');
  }

  if (!mongoose.isObjectIdOrHexString(productId)) {
    throw new AppError('Invalid product ID.', 400, 'INVALID_ID');
  }

  const list = await ShoppingList.findById(listId).select('householdId').lean();

  if (!list) {
    throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
  }

  const membership = await Household.exists({
    _id: list.householdId,
    users: userId,
  });

  if (!membership) {
    throw new AppError('Access to this shopping list is forbidden.', 403, 'LIST_ACCESS_DENIED');
  }

  const isAdmin = householdList.some(
    (entry) =>
      String(entry.householdId) === String(list.householdId) &&
      entry.role === 'admin'
  );

  const product = await Product.findById(productId).select('productName unit').lean();

  if (!product) {
    throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }

  const selectedUnit = Array.isArray(product.unit)
  ? product.unit.find((option) => option?.name === unit)
  : undefined;

  if (!selectedUnit) {
    throw new AppError('Unit is not available for this product.', 400, 'INVALID_UNIT');
  }

  const item = {
    _id: new mongoose.Types.ObjectId(),
    productId: product._id,
    productName: product.productName,
    status: isAdmin ? 'approved' : 'user_suggested',
    suggester: userId,
    approver: isAdmin ? userId : null,
    quantity,
    unit: { name: selectedUnit.name, value: selectedUnit.value },
    notes,
  };

  const result = await ShoppingList.updateOne(
    { _id: list._id, householdId: list.householdId },
    { $push: { items: item } },
    { runValidators: true }
  );

  if (result.matchedCount === 0) {
    throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
  }

  return item;
}

module.exports = { addItemToList };