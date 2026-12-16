const Household = require('../models/household.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const { AppError } = require('../middleware/error.middleware.js');

async function createWeeklyList({ householdId, userId, name }) {
  const household = await Household.findById(householdId).select('users').lean();

  if (!household) {
    throw new AppError('Household not found.', 404, 'HOUSEHOLD_NOT_FOUND');
  }

  if (!household.users.some((memberId) => String(memberId) === String(userId))) {
    throw new AppError('Access to this household is forbidden.', 403, 'HOUSEHOLD_ACCESS_DENIED');
  }

  const activeListFilter = { householdId, type: 'current_week' };
  const existingList = await ShoppingList.findOne(activeListFilter);

  if (existingList) {
    return { list: existingList, created: false };
  }

  try {
    const list = await ShoppingList.create({ ...activeListFilter, name });
    return { list, created: true };
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.householdId) {
      const list = await ShoppingList.findOne(activeListFilter);
      if (list) {
        return { list, created: false };
      }
    }

    throw error;
  }
}

async function getActiveWeeklyList({ householdId, userId }) {
  const household = await Household.findById(householdId)
    .select('users')
    .lean();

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

  const viewerId = String(userId);

const visibleItems = (list.items ?? []).filter(({ viewProduct, suggester }) => {
  if (!viewProduct?.length) {
    return true;
  }

  return (
    String(suggester) === viewerId ||
    viewProduct.some((allowedUserId) => String(allowedUserId) === viewerId)
  );
});

return { ...list, items: visibleItems };
}

module.exports = { createWeeklyList, getActiveWeeklyList };