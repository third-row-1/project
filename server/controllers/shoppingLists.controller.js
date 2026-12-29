const mongoose = require('mongoose');
const { AppError } = require('../middleware/error.middleware.js');
const {
  createWeeklyList,
  getActiveWeeklyList,
  getShoppingListsByType,
  findVisibleShoppingList,
} = require('../services/shoppingLists.service.js');
const { publishShoppingListChange } = require('../services/shoppingListEvents.service.js');

const {
  refreshSystemSuggestions
} = require('../services/suggestions.service.js');

const ShoppingList = require('../models/shoppingList.model.js');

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

    if (created) publishShoppingListChange(householdId, list._id);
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

async function getShoppingListById(req, res, next) {
  try {
    const list = await findVisibleShoppingList({
      listId: req.params.listId,
      householdId: req.householdId,
      userId: req.user._id,
    });
    return res.status(200).json(list);
  } catch (error) {
    return next(error);
  }
}

async function deleteShoppingList(req, res, next) {
  try {
    const { listId } = req.params;

    if (!mongoose.isObjectIdOrHexString(listId)) {
      throw new AppError('Invalid list ID.', 400, 'INVALID_LIST_ID');
    }

    const deleted = await ShoppingList.findOneAndDelete({
      _id: listId,
      householdId: req.householdId,
    });
    if (!deleted) throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');

    publishShoppingListChange(req.householdId, listId);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}
async function getListsByType(req, res, next) {
  try {
    const { type } = req.params;

    if (!ShoppingList.schema.path('type').enumValues.includes(type)) {
      throw new AppError('Invalid shopping list type.', 400, 'INVALID_LIST_TYPE');
    }

    const lists = await getShoppingListsByType({
      householdId: req.householdId,
      type,
      userId: req.user._id,
    });

    return res.status(200).json(lists);
  } catch (error) {
    return next(error);
  }
}

async function postSpecialShoppingList(req, res, next) {
  try {
    const { name, scheduledDate } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError(
        'List name is required.',
        400,
        'INVALID_LIST_NAME'
      );
    }

    let parsedDate = null;

    if (scheduledDate != null && scheduledDate !== '') {
      parsedDate = new Date(scheduledDate);

      if (
        typeof scheduledDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate) ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== scheduledDate
      ) {
        throw new AppError(
          'Invalid scheduled date.',
          400,
          'INVALID_SCHEDULED_DATE'
        );
      }
    }

    const list = await ShoppingList.create({
      householdId: req.householdId,
      name: name.trim(),
      type: 'special',
      scheduledDate: parsedDate,
      items: [],
    });

    publishShoppingListChange(req.householdId, list._id);
    return res.status(201).json(list);
  } catch (error) {
    return next(error);
  }
}

async function postRefreshSystemSuggestions(req, res, next) {
  try {
    const result = await refreshSystemSuggestions(
      req.householdId
    );

    if (result.addedCount > 0) publishShoppingListChange(req.householdId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  postShoppingList,
  getShoppingList,
  getShoppingListById,
  deleteShoppingList,
  getListsByType,
  postSpecialShoppingList,
  postRefreshSystemSuggestions,
};
