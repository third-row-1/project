const mongoose = require('mongoose');
const ShoppingList = require('../models/shoppingList.model.js');
const PurchaseHistory = require('../models/purchaseHistory.model.js');
const { AppError } = require('../middleware/error.middleware.js');

async function saveCheckoutHistory({ listId, householdId }) {
  const purchaseDate = new Date();

  return mongoose.connection.transaction(async (session) => {
    const list = await ShoppingList.findOne({
      _id: listId,
      householdId,
    })
      .select('items')
      .session(session)
      .lean();

    if (!list) {
      throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
    }

   const cartItems = list.items.filter((item) => {
  const currentStatus = item.statuses?.at(-1) ?? item.status;
  return currentStatus === 'in_cart';
});

if (cartItems.length === 0) {
  throw new AppError('The cart is empty.', 400, 'EMPTY_CART');
}

const purchasedItems = cartItems.filter((item) => item.checkedOutAt == null);

if (purchasedItems.length === 0) {
  throw new AppError(
    'These cart items were already checked out.',
    409,
    'CHECKOUT_ALREADY_PROCESSED'
  );
}

    if (purchasedItems.length === 0) {
      throw new AppError('The cart is empty.', 400, 'EMPTY_CART');
    }

    const purchasesByProduct = new Map();

    for (const item of purchasedItems) {
      const productKey = String(item.productId);
      const quantityInBaseUnit = item.quantity * item.unit?.value;

      if (!Number.isFinite(quantityInBaseUnit) || quantityInBaseUnit <= 0) {
        throw new AppError(
          'Invalid purchased item quantity or unit.',
          400,
          'INVALID_PURCHASE_QUANTITY'
        );
      }

      if (!purchasesByProduct.has(productKey)) {
        purchasesByProduct.set(productKey, {
          productId: item.productId,
          previousQuantity: 0,
          notes: [],
        });
      }

      const purchase = purchasesByProduct.get(productKey);
      purchase.previousQuantity += quantityInBaseUnit;

      const text = item.notes?.trim();

      if (text) {
        purchase.notes.push({
          text,
          quantity: item.quantity,
          unit: {
            name: item.unit.name,
            value: item.unit.value,
          },
        });
      }
    }

    const operations = [...purchasesByProduct.values()].map((purchase) => ({
      updateOne: {
        filter: {
          _id: {
            productId: purchase.productId,
            householdId,
          },
        },
        update: {
          $set: {
            previousQuantity: purchase.previousQuantity,
            previousDate: purchaseDate,
            notes: purchase.notes,
          },
        },
        upsert: true,
      },
    }));

    const purchasedItemIds = purchasedItems.map((item) => item._id);

await ShoppingList.updateOne(
  { _id: listId, householdId },
  { $set: { 'items.$[purchased].checkedOutAt': purchaseDate } },
  {
    arrayFilters: [
      {
        'purchased._id': { $in: purchasedItemIds },
        'purchased.checkedOutAt': null,
      },
    ],
    session,
  }
);
    await PurchaseHistory.bulkWrite(operations, { session });

    return {
      productsSaved: purchasesByProduct.size,
      purchaseDate,
    };
  });
}

module.exports = { saveCheckoutHistory };