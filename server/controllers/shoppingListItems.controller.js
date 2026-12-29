const { AppError } = require('../middleware/error.middleware.js');
const {
  addItemToList,
  updateShoppingListItem,
  deleteShoppingListItem,
  setShoppingListItemInCart,
} = require('../services/shoppingListItems.service.js');
const mongoose = require('mongoose');
const ShoppingList = require('../models/shoppingList.model.js');
const { publishShoppingListChange } = require('../services/shoppingListEvents.service.js');

function parsePackageSize(packageSize) {
  if (
    !packageSize ||
    typeof packageSize.name !== 'string' ||
    !packageSize.name.trim() ||
    !Number.isFinite(packageSize.value)
  ) {
    throw new AppError('Invalid package size.', 400, 'INVALID_PACKAGE_SIZE');
  }

  return { name: packageSize.name.trim(), value: packageSize.value };
}

async function removeShoppingListItem(req, res, next) {
  try {
    const { listId, itemId } = req.params;

    await deleteShoppingListItem({
      listId,
      itemId,
      householdId: req.householdId,
      userId: req.user._id,
      membership: req.membership,
    });

    publishShoppingListChange(req.householdId, listId);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}
async function postShoppingListItem(req, res, next) {
  try {
    const { listId } = req.params;
    const { productId, quantity, unit, packageSize, notes = '' } = req.body ?? {};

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
      packageSize: packageSize == null ? undefined : parsePackageSize(packageSize),
      notes: notes.trim(),
    });

    publishShoppingListChange(req.householdId, listId);
    return res.status(201).json(item);
  } catch (error) {
    return next(error);
  }
}


async function approveShoppingListItem(req, res, next) {
  try {
    const { listId, itemId } = req.params;
    const userId = req.user._id;

    if (
      !mongoose.isObjectIdOrHexString(listId) ||
      !mongoose.isObjectIdOrHexString(itemId)
    ) {
      throw new AppError('Invalid ID.', 400, 'INVALID_ID');
    }

    const itemObjectId = new mongoose.Types.ObjectId(itemId);
    const listFilter = {
      _id: listId,
      householdId: req.householdId,
      type: { $in: ['current_week', 'special'] },
  };
    const visibleItem = {
      _id: itemObjectId,
      $or: [
        { viewProduct: null },
        { viewProduct: { $size: 0 } },
        { viewProduct: userId },
        { suggester: userId },
      ],
    };

    const updatedList = await ShoppingList.findOneAndUpdate(
      {
        ...listFilter,
        items: {
          $elemMatch: {
            ...visibleItem,
            statuses: {
              $size: 1,
              $in: ['user_suggested', 'system_suggested']
          },
          },
        },
      },
      [
        {
          $set: {
            items: {
              $map: {
                input: '$items',
                as: 'item',
                in: {
                  $cond: [
                    { $eq: ['$$item._id', itemObjectId] },
                    {
                      $mergeObjects: [
                        '$$item',
                        {
                          approver: userId,
                          statuses: {
                            $concatArrays: [
                                '$$item.statuses',
                                ['approved']
                            ]
                        },
                        },
                      ],
                    },
                    '$$item',
                  ],
                },
              },
            },
          },
        },
      ],
      { returnDocument: 'after', updatePipeline: true }
    ).lean();

    if (updatedList) {
      const item = updatedList.items.find(
        (entry) => String(entry._id) === String(itemObjectId)
      );
      publishShoppingListChange(req.householdId, listId);
      return res.status(200).json(item);
    }

    const itemIsVisible = await ShoppingList.exists({
      ...listFilter,
      items: { $elemMatch: visibleItem },
    });

    if (itemIsVisible) {
      throw new AppError('Item is not pending approval.', 409, 'NOT_PENDING');
    }

    throw new AppError('Item not found.', 404, 'ITEM_NOT_FOUND');
  } catch (error) {
    return next(error);
  }
}
// עדכון מוצר בודד
async function patchShoppingListItem(req, res, next) {
  try {
    const { listId, itemId } = req.params;
    const { quantity, unit, notes, statuses, packageSize } = req.body ?? {};
    const changes = {};
    if (quantity !== undefined) {
      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new AppError('Quantity must be positive.', 400, 'INVALID_QUANTITY');
      }
      changes.quantity = quantity;
    }

    if (unit !== undefined) {
      if (
        !unit ||
        typeof unit.name !== 'string' ||
        !unit.name.trim() ||
        !Number.isFinite(unit.value)
      ) {
        throw new AppError('Invalid unit.', 400, 'INVALID_UNIT');
      }
    
      changes.unit = {
        name: unit.name.trim(),
        value: unit.value,
      };
    }
    if (packageSize !== undefined) {
      changes.packageSize = parsePackageSize(packageSize);
    }

    if (notes !== undefined) {
      if (typeof notes !== 'string') {
        throw new AppError('Notes must be a string.', 400, 'INVALID_NOTES');
      }
      changes.notes = notes.trim();
    }
    if (statuses !== undefined) {
      if (
        !Array.isArray(statuses) ||
        statuses.length === 0 ||
        !statuses.every(status =>
          ['system_suggested', 'user_suggested', 'approved', 'in_cart'].includes(status)
        )
      ) {
        throw new AppError('Invalid statuses.', 400, 'INVALID_STATUSES');
      }
    
      changes.statuses = statuses;
    }

    if (Object.keys(changes).length === 0) {
      throw new AppError('No editable fields provided.', 400, 'EMPTY_ITEM_UPDATE');
    }

    const item = await updateShoppingListItem({
  listId,
  itemId,
  userId: req.user._id,
  householdId: req.householdId,
  membership: req.membership,
  changes,
});

    publishShoppingListChange(req.householdId, listId);
    return res.status(200).json(item);

  } catch (error) {
    return next(error);
  }
}


async function patchShoppingListItemCart(req, res, next) {
  try {
    const { listId, itemId } = req.params;
    const { inCart } = req.body ?? {};

    if (typeof inCart !== 'boolean') {
      throw new AppError('inCart must be a boolean.', 400, 'INVALID_CART_STATE');
    }

    const item = await setShoppingListItemInCart({
      listId,
      itemId,
      householdId: req.householdId,
      userId: req.user._id,
      inCart,
    });

    publishShoppingListChange(req.householdId, listId);
    return res.status(200).json(item);
  } catch (error) {
    return next(error);
  }
}
module.exports = {
  postShoppingListItem,
  approveShoppingListItem,
  patchShoppingListItem,
  removeShoppingListItem,
  patchShoppingListItemCart,
};
