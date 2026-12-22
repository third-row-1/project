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
    throw new AppError(
      'Access to this shopping list is forbidden.',
      403,
      'LIST_ACCESS_DENIED'
    );
  }

  const isAdmin = householdList.some(
    (entry) =>
      String(entry.householdId) === String(list.householdId) &&
      entry.role === 'admin'
  );

  const product = await Product.findById(productId)
    .select('productName unit')
    .lean();

  if (!product) {
    throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }

  const selectedUnit = product.unit.find(
    (option) =>
      option.name.trim() === changes.unit.name.trim() &&
      Number(option.value) === Number(changes.unit.value)
  );

  if (!selectedUnit) {
    throw new AppError(
      'Unit is not available for this product.',
      400,
      'INVALID_UNIT'
    );
  }

  const initialStatus = isAdmin ? 'approved' : 'user_suggested';

  const item = {
    _id: new mongoose.Types.ObjectId(),
    productId: product._id,
    productName: product.productName,
   status: initialStatus,
statuses: [initialStatus],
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

function getEditableItemFilter({ itemId, userId, membership }) {
  const filter = {
    _id: itemId,
    $or: [
      { viewProduct: null },
      { viewProduct: { $size: 0 } },
      { viewProduct: userId },
      { suggester: userId },
    ],
  };

  if (membership.role !== 'admin') {
    filter.suggester = userId;
    filter.status = 'user_suggested';
  }

  return filter;
}

async function updateShoppingListItem({
  listId,
  itemId,
  userId,
  householdId,
  membership,
  changes,
}) {
  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError('Invalid list ID.', 400, 'INVALID_LIST_ID');
  }

  if (!mongoose.isObjectIdOrHexString(itemId)) {
    throw new AppError('Invalid item ID.', 400, 'INVALID_ITEM_ID');
  }

  const itemFilter = getEditableItemFilter({ itemId, userId, membership });

  const editFilter = {
    _id: listId,
    householdId,
    items: { $elemMatch: itemFilter },
  };

  const editableList = await ShoppingList.findOne(editFilter)
    .select({ items: { $elemMatch: itemFilter } })
    .lean();

  if (!editableList?.items?.length) {
    throw new AppError('Item cannot be edited.', 403, 'ITEM_EDIT_DENIED');
  }

  const item = editableList.items[0];
  const fieldsToSet = {};

  // עדכון כמות
  if (changes.quantity !== undefined) {
    fieldsToSet['items.$.quantity'] = changes.quantity;
  }

  // עדכון יחידת מידה
  if (changes.unit !== undefined) {
    const product = await Product.findById(item.productId)
      .select('unit')
      .lean();

    if (!product) {
      throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
    }

    const selectedUnit = product.unit.find(
      (option) =>
        option.name === changes.unit.name &&
        option.value === changes.unit.value
    );

    if (!selectedUnit) {
      throw new AppError(
        'Unit is not available for this product.',
        400,
        'INVALID_UNIT'
      );
    }

    fieldsToSet['items.$.unit'] = {
      name: selectedUnit.name,
      value: selectedUnit.value,
    };
  }

  // עדכון גודל אריזה
  if (changes.packageSize !== undefined) {
    const product = await Product.findById(item.productId)
      .select('packageSizes')
      .lean();

    if (!product) {
      throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
    }

    const selectedPackageSize = product.packageSizes.find(
      (option) =>
        option.name === changes.packageSize.name &&
        option.value === changes.packageSize.value
    );

    if (!selectedPackageSize) {
      throw new AppError(
        'Package size is not available for this product.',
        400,
        'INVALID_PACKAGE_SIZE'
      );
    }

    fieldsToSet['items.$.packageSize'] = {
      name: selectedPackageSize.name,
      value: selectedPackageSize.value,
    };
  }

  // עדכון הערות
  if (changes.notes !== undefined) {
    fieldsToSet['items.$.notes'] = changes.notes;
  }

  // עדכון היסטוריית סטטוסים
  if (changes.statuses !== undefined) {
    fieldsToSet['items.$.statuses'] = changes.statuses;
  }

  if (Object.keys(fieldsToSet).length === 0) {
    throw new AppError(
      'No fields to update.',
      400,
      'EMPTY_ITEM_UPDATE'
    );
  }

  const updatedList = await ShoppingList.findOneAndUpdate(
    editFilter,
    { $set: fieldsToSet },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!updatedList) {
    throw new AppError('Item cannot be edited.', 403, 'ITEM_EDIT_DENIED');
  }

  return updatedList.items.find(
    (entry) => String(entry._id) === String(itemId)
  );
}

async function deleteShoppingListItem({
  listId,
  itemId,
  householdId,
  userId,
  membership,
}) {
  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError('Invalid list ID.', 400, 'INVALID_LIST_ID');
  }

  if (!mongoose.isObjectIdOrHexString(itemId)) {
    throw new AppError('Invalid item ID.', 400, 'INVALID_ITEM_ID');
  }

  const itemFilter = getEditableItemFilter({ itemId, userId, membership });

  const result = await ShoppingList.updateOne(
    {
      _id: listId,
      householdId,
      items: { $elemMatch: itemFilter },
    },
    { $pull: { items: itemFilter } }
  );

  if (result.modifiedCount !== 1) {
    throw new AppError('Item not found.', 404, 'ITEM_NOT_FOUND');
  }
}


async function setShoppingListItemInCart({
  listId,
  itemId,
  householdId,
  userId,
  inCart,
}) {
  if (!mongoose.isObjectIdOrHexString(itemId)) {
    throw new AppError('Invalid item ID.', 400, 'INVALID_ITEM_ID');
  }

  const visibleItem = {
    _id: itemId,
    $or: [
      { viewProduct: null },
      { viewProduct: { $size: 0 } },
      { viewProduct: userId },
      { suggester: userId },
    ],
  };

  const listFilter = { _id: listId, householdId };
  const list = await ShoppingList.findOne({
    ...listFilter,
    items: { $elemMatch: visibleItem },
  })
    .select({ items: { $elemMatch: visibleItem } })
    .lean();

  const item = list?.items?.[0];

  if (!item) {
    throw new AppError('Item not found.', 404, 'ITEM_NOT_FOUND');
  }

  const statuses = item.statuses?.length ? item.statuses : [item.status];
  const currentStatus = statuses.at(-1);

  if (inCart && currentStatus !== 'approved' && currentStatus !== 'in_cart') {
    throw new AppError('Item must be approved first.', 409, 'ITEM_NOT_APPROVED');
  }

  if (
    (inCart && currentStatus === 'in_cart') ||
    (!inCart && (currentStatus !== 'in_cart' || statuses.length === 1))
  ) {
    return item;
  }

  const nextStatuses = inCart
    ? [...statuses, 'in_cart']
    : statuses.slice(0, -1);

  const updatedList = await ShoppingList.findOneAndUpdate(
    {
      ...listFilter,
      items: {
        $elemMatch: {
          ...visibleItem,
          status: item.status,
          statuses: item.statuses ?? null,
        },
      },
    },
    {
      $set: {
        'items.$.statuses': nextStatuses,
        'items.$.status': nextStatuses.at(-1),
      },
    },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!updatedList) {
    throw new AppError(
      'Item changed. Reload the list and try again.',
      409,
      'ITEM_CHANGED'
    );
  }

  return updatedList.items.find(
    (entry) => String(entry._id) === String(itemId)
  );
}

module.exports = {
  addItemToList,
  updateShoppingListItem,
  deleteShoppingListItem,
  setShoppingListItemInCart,
};