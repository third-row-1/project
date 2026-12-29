const Household = require('../models/household.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const { AppError } = require('../middleware/error.middleware.js');

const populateItemProducts = {
  path: 'items.productId',
  select: 'category unit packageSizes',
};

async function getShoppingListsByType({ householdId, type, userId }) {
  const lists = await ShoppingList.find({ householdId, type })
    .populate(populateItemProducts)
    .sort({ date: -1, _id: -1 })
    .lean();

  return lists.map((list) => filterVisibleItems(list, userId));
}

async function findVisibleShoppingList({ listId, householdId, userId }) {
  const list = await ShoppingList.findOne({ _id: listId, householdId })
    .populate(populateItemProducts)
    .lean();

  if (!list) throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
  return filterVisibleItems(list, userId);
}

function filterVisibleItems(list, userId) {
  const viewerId = String(userId);

  const items = (list.items ?? []).filter(({ viewProduct, suggester }) => {
    if (!viewProduct?.length) {
      return true;
    }

    return (
      String(suggester) === viewerId ||
      viewProduct.some((allowedUserId) => String(allowedUserId) === viewerId)
    );
  });

  return { ...list, items };
}

async function createWeeklyList({ householdId, userId, name }) {
  const household = await Household.findById(householdId).select('users').lean();

  if (!household) {
    throw new AppError('Household not found.', 404, 'HOUSEHOLD_NOT_FOUND');
  }

  if (!household.users.some((memberId) => String(memberId) === String(userId))) {
    throw new AppError(
      'Access to this household is forbidden.',
      403,
      'HOUSEHOLD_ACCESS_DENIED'
    );
  }

  const activeListFilter = { householdId, type: 'current_week' };
  const existingList = await ShoppingList.findOne(activeListFilter).lean();

  if (existingList) {
    return { list: filterVisibleItems(existingList, userId), created: false };
  }

  try {
    const list = await ShoppingList.create({ ...activeListFilter, name });
    return { list, created: true };
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.householdId) {
      const list = await ShoppingList.findOne(activeListFilter).lean();

      if (list) {
        return { list: filterVisibleItems(list, userId), created: false };
      }
    }

    throw error;
  }
}

async function getActiveWeeklyList({ householdId, userId }) {
  const household = await Household.findById(householdId).select('users').lean();

  if (!household) {
    throw new AppError('Household not found.', 404, 'HOUSEHOLD_NOT_FOUND');
  }

  const isMember = household.users.some(
    (memberId) => String(memberId) === String(userId)
  );

  if (!isMember) {
    throw new AppError(
      'Access to this household is forbidden.',
      403,
      'HOUSEHOLD_ACCESS_DENIED'
    );
  }

  const list = await ShoppingList.findOne({
    householdId,
    type: 'current_week',
  }).lean();

  if (!list) {
    throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
  }

  return filterVisibleItems(list, userId);
}


module.exports = { createWeeklyList, getActiveWeeklyList, getShoppingListsByType, findVisibleShoppingList };
