const mongoose = require('mongoose');
const ShoppingList = require('../models/shoppingList.model.js');
const PurchaseHistory = require('../models/purchaseHistory.model.js');
const { AppError } = require('../middleware/error.middleware.js');
const { updatePurchaseHistory } = require('./prediction.service.js');
async function validateCheckout({ listId, householdId }) {
  const list = await ShoppingList.findOne({
    _id: listId,
    householdId,
    type: 'current_week',
  })
    .select('items')
    .lean();

  if (!list) {
    throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
  }

  const cartItems = list.items.filter(
    (item) => item.statuses?.at(-1) === 'in_cart'
  );

  if (cartItems.length === 0) {
    throw new AppError('The cart is empty.', 400, 'EMPTY_CART');
  }

  const previousList = await ShoppingList.findOne({
    householdId,
    type: 'previous_week',
  }).select('_id').lean();

  if (!previousList) {
    throw new AppError(
      'Shopping list of last week not found.',
      404,
      'LIST_NOT_FOUND'
    );
  }

  return {
    canCheckout: true,
    cartCount: cartItems.length,
  };
}

async function checkoutInSession({ listId, householdId, purchaseDate, session }) {
    const list = await ShoppingList.findOne({
      _id: listId,
      householdId,
      type: 'current_week',
    })
      .select('items')
      .session(session)
      .lean();

    if (!list) {
      throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
    }
    const cartItems = list.items.filter((item) => {
      const currentStatus = item.statuses?.at(-1);
      return currentStatus === 'in_cart';
    });

    if (cartItems.length === 0) {
      throw new AppError('The cart is empty.', 400, 'EMPTY_CART');
    }

    for (const item of cartItems) {
      await updatePurchaseHistory({
        productId: item.productId,
        householdId,
        currentDate: purchaseDate,
        session
      });
    }

    // 2. חיפוש רשימת השבוע הקודם
    let listLastWeek = await ShoppingList.findOne({
      householdId,
      type: 'previous_week',
    }).session(session);

    // 3. העברת המוצרים שנרכשו לרשימת השבוע הקודם
if (listLastWeek) {
  const purchasedItems = cartItems.map((item) => ({
    ...item,
    statuses: [...item.statuses, 'approved'],
  }));

  await ShoppingList.updateOne(
    {
      _id: listLastWeek._id,
      householdId,
      type: 'previous_week',
    },
    {
      $set: {
        items: purchasedItems,
        date: purchaseDate,
      },
    },
    {
      session,
    }
  );
} else {
  throw new AppError(
    'Shopping list of last week not found.',
    404,
    'LIST_NOT_FOUND'
  );
}

    // 4. הסרת המוצרים שנרכשו מהרשימה הנוכחית
    const purchasedProductIds = cartItems.map(item => item.productId);

    await ShoppingList.updateOne(
      {
        _id: listId,
        householdId,
        type: 'current_week',
      },
      {
        $pull: {
          items: {
            productId: { $in: purchasedProductIds },
          },
        },
      },
      { session }
    );
    return {
      success: true,
      purchasedCount: cartItems.length,
    };
}

async function saveCheckoutHistory({ listId, householdId, purchaseDate = new Date() }) {
  return mongoose.connection.transaction((session) =>
    checkoutInSession({ listId, householdId, purchaseDate, session })
  );
}

module.exports = {
  saveCheckoutHistory,
  validateCheckout,
};