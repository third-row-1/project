const { AppError } = require('../middleware/error.middleware.js');
const {
  addItemToList,
  updateShoppingListItem,
} = require('../services/shoppingListItems.service.js');
const mongoose = require('mongoose');
const ShoppingList = require('../models/shoppingList.model.js');
async function postShoppingListItem(req, res, next) {
  try {
    const { listId } = req.params;
    const { productId, quantity, unit, notes = '' } = req.body ?? {};

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new AppError('Quantity must be positive.', 400, 'INVALID_QUANTITY');
    }

    if (typeof unit !== 'string' || !unit.trim()) {
      throw new AppError('Unit is required.', 400, 'INVALID_UNIT');
    }

    if (typeof notes !== 'string') {
      throw new AppError('Notes must be a string.', 400, 'INVALID_NOTES');
    }

    const item = await addItemToList({
      listId,
      userId: req.user._id,
      householdList: req.user.householdList,
      productId,
      quantity,
      unit: unit.trim(),
      notes: notes.trim(),
    });

    return res.status(201).json(item);
  } catch (error) {
    return next(error);
  }
}


async function approveShoppingListItem(req, res, next) {
  try {
    const { listId, itemId } = req.params;

    if (!mongoose.isObjectIdOrHexString(listId) || !mongoose.isObjectIdOrHexString(itemId)) {
      throw new AppError('Invalid ID.', 400, 'INVALID_ID');
    }

    const list = await ShoppingList.findOne({ _id: listId, householdId: req.householdId });
    if (!list) throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');

    const item = list.items.id(itemId);
    if (!item) throw new AppError('Item not found.', 404, 'ITEM_NOT_FOUND');

    if (!['user_suggested', 'system_suggested'].includes(item.status)) {
      throw new AppError('Item is not pending approval.', 409, 'NOT_PENDING');
    }

    item.status = 'approved';
    item.approver = req.user._id;
    await list.save();

    return res.json(item);
  } catch (error) {
    return next(error);
  }
}

async function patchShoppingListItem(req, res, next) {
  try {
    const { listId, itemId } = req.params;
    const { quantity, unit, notes } = req.body ?? {};
    const changes = {};

    if (quantity !== undefined) {
      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new AppError('Quantity must be positive.', 400, 'INVALID_QUANTITY');
      }
      changes.quantity = quantity;
    }

    if (unit !== undefined) {
      if (typeof unit !== 'string' || !unit.trim()) {
        throw new AppError('Unit is required.', 400, 'INVALID_UNIT');
      }
      changes.unit = unit.trim();
    }

    if (notes !== undefined) {
      if (typeof notes !== 'string') {
        throw new AppError('Notes must be a string.', 400, 'INVALID_NOTES');
      }
      changes.notes = notes.trim();
    }

    if (Object.keys(changes).length === 0) {
      throw new AppError('No editable fields provided.', 400, 'EMPTY_ITEM_UPDATE');
    }

    const item = await updateShoppingListItem({
      listId,
      itemId,
      userId: req.user._id,
      householdList: req.user.householdList,
      changes,
    });

    return res.status(200).json(item);

  } catch (error) {
    return next(error);
  }
}

module.exports = {
  postShoppingListItem,
  approveShoppingListItem,
  patchShoppingListItem,
};
