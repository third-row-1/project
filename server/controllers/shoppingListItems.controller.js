const { AppError } = require('../middleware/error.middleware.js');
const { addItemToList } = require('../services/shoppingListItems.service.js');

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

module.exports = { postShoppingListItem };