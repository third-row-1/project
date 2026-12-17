const { AppError } = require('../middleware/error.middleware.js');
const {
  addItemToList,
  updateShoppingListItem,
} = require('../services/shoppingListItems.service.js');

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

module.exports = { postShoppingListItem, patchShoppingListItem };