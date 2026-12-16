const mongoose = require('mongoose');
const { AppError } = require('../middleware/error.middleware.js');
const {
  createWeeklyList,
  getActiveWeeklyList,
} = require('../services/shoppingLists.service.js');

async function postShoppingList(req, res, next) {
  try {
    const { householdId } = req.params;
    const { name } = req.body ?? {};

    if (!mongoose.isObjectIdOrHexString(householdId)) {
      throw new AppError('Invalid household ID.', 400, 'INVALID_HOUSEHOLD_ID');
    }

    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError('List name is required.', 400, 'INVALID_LIST_NAME');
    }

    const { list, created } = await createWeeklyList({
      householdId,
      userId: req.user._id,
      name: name.trim(),
    });

    return res.status(created ? 201 : 200).json(list);
  } catch (error) {
    return next(error);
  }
}

async function getShoppingList(req, res, next) {
  try {
    const { householdId } = req.params;

    if (!mongoose.isObjectIdOrHexString(householdId)) {
      throw new AppError('Invalid household ID.', 400, 'INVALID_HOUSEHOLD_ID');
    }

    const list = await getActiveWeeklyList({
      householdId,
      userId: req.user._id,
    });

    return res.status(200).json(list);
  } catch (error) {
    return next(error);
  }
}

module.exports = { postShoppingList, getShoppingList };