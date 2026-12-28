const mongoose = require("mongoose");
const Household = require("../models/household.model.js");
const Product = require("../models/product.model.js");
const ShoppingList = require("../models/shoppingList.model.js");
const { AppError } = require("../middleware/error.middleware.js");

function getCatalogPackageSize(product, requestedSize) {
  const selectedSize = product.packageSizes?.find(
    ({ name, value }) => name === requestedSize.name && value === requestedSize.value
  );

  if (!selectedSize) {
    throw new AppError(
      "Package size is not available for this product.",
      400,
      "INVALID_PACKAGE_SIZE"
    );
  }

  return { name: selectedSize.name, value: selectedSize.value };
}

async function addItemToList({
  listId,
  userId,
  householdList = [],
  productId,
  quantity,
  unit,
  packageSize,
  notes,
}) {
  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError("Invalid list ID.", 400, "INVALID_LIST_ID");
  }

  if (!mongoose.isObjectIdOrHexString(productId)) {
    throw new AppError("Invalid product ID.", 400, "INVALID_ID");
  }

  const list = await ShoppingList.findById(listId).select("householdId").lean();

  if (!list) {
    throw new AppError("Shopping list not found.", 404, "LIST_NOT_FOUND");
  }

  const membership = await Household.exists({
    _id: list.householdId,
    users: userId,
  });

  if (!membership) {
    throw new AppError(
      "Access to this shopping list is forbidden.",
      403,
      "LIST_ACCESS_DENIED"
    );
  }

  const isAdmin = householdList.some(
    (entry) =>
      String(entry.householdId) === String(list.householdId) &&
      entry.role === "admin"
  );

  const product = await Product.findById(productId)
    .select("productName unit packageSizes")
    .lean();

  if (!product) {
    throw new AppError("Product not found.", 404, "PRODUCT_NOT_FOUND");
  }

  const existingItem = await ShoppingList.exists({
    _id: list._id,
    householdId: list.householdId,
    "items.productId": productId,
  });

  if (existingItem) {
    throw new AppError("Product already exists in the shopping list.", 409, "PRODUCT_ALREADY_EXISTS");
  }

  const selectedUnit = product.unit.find(
    (option) => option.name === unit
  );

  if (!selectedUnit) {
    throw new AppError(
      "Unit is not available for this product.",
      400,
      "INVALID_UNIT"
    );
  }

  const initialStatus = isAdmin ? "approved" : "user_suggested";

  const item = {
    _id: new mongoose.Types.ObjectId(),
    productId: product._id,
    productName: product.productName,

    statuses: [initialStatus],
    suggester: userId,
    approver: isAdmin ? userId : null,
    quantity,
    unit: { name: selectedUnit.name, value: selectedUnit.value },
    notes,
  };

  if (packageSize !== undefined) {
    item.packageSize = getCatalogPackageSize(product, packageSize);
  }

  const result = await ShoppingList.updateOne(
    {
      _id: list._id,
      householdId: list.householdId,
      "items.productId": { $ne: productId }
    },
    { $push: { items: item } },
    { runValidators: true }
  );

  if (result.matchedCount === 0) {
    const listExists = await ShoppingList.exists({
      _id: list._id,
      householdId: list.householdId
    });

    if (!listExists) {
      throw new AppError(
        "Shopping list not found.",
        404,
        "LIST_NOT_FOUND"
      );
    }

    throw new AppError(
      "Product already exists in the shopping list.",
      409,
      "PRODUCT_ALREADY_EXISTS"
    );
  }

  return item;
}

function getEditableItemFilter({ itemId, userId, membership }) {
  const filter = {
    _id: itemId,
    $or: [
      { viewProduct: null },
      { viewProduct: { $size: 0 } },
      { viewProduct: userId },
      { suggester: userId },
    ],
  };

  if (membership.role !== "admin") {
    filter.suggester = userId;
    filter.statuses = ["user_suggested"];
  }

  return filter;
}

async function updateShoppingListItem({
  listId,
  itemId,
  userId,
  householdId,
  membership,
  changes,
}) {
  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError("Invalid list ID.", 400, "INVALID_LIST_ID");
  }

  if (!mongoose.isObjectIdOrHexString(itemId)) {
    throw new AppError("Invalid item ID.", 400, "INVALID_ITEM_ID");
  }

  const itemFilter = getEditableItemFilter({ itemId, userId, membership });

  const editFilter = {
    _id: listId,
    householdId,
    type: { $in: ['current_week', 'special'] },
    items: { $elemMatch: itemFilter },
  };

  const editableList = await ShoppingList.findOne(editFilter)
    .select({ items: { $elemMatch: itemFilter } })
    .lean();

  if (!editableList?.items?.length) {
    throw new AppError("Item cannot be edited.", 403, "ITEM_EDIT_DENIED");
  }

  const item = editableList.items[0];
  const fieldsToSet = {};

  // עדכון כמות
  if (changes.quantity !== undefined) {
    fieldsToSet["items.$.quantity"] = changes.quantity;
  }

  // עדכון יחידת מידה
  if (changes.unit !== undefined) {
    const product = await Product.findById(item.productId)
      .select("unit")
      .lean();

    if (!product) {
      throw new AppError("Product not found.", 404, "PRODUCT_NOT_FOUND");
    }

    const selectedUnit = product.unit.find(
      (option) =>
        option.name === changes.unit.name && option.value === changes.unit.value
    );

    if (!selectedUnit) {
      throw new AppError(
        "Unit is not available for this product.",
        400,
        "INVALID_UNIT"
      );
    }

    fieldsToSet["items.$.unit"] = {
      name: selectedUnit.name,
      value: selectedUnit.value,
    };
  }

  // עדכון גודל אריזה
  if (changes.packageSize !== undefined) {
    const product = await Product.findById(item.productId)
      .select("packageSizes")
      .lean();

    if (!product) {
      throw new AppError("Product not found.", 404, "PRODUCT_NOT_FOUND");
    }

    fieldsToSet["items.$.packageSize"] = getCatalogPackageSize(product, changes.packageSize);
  }

  // עדכון הערות
  if (changes.notes !== undefined) {
    fieldsToSet["items.$.notes"] = changes.notes;
  }

  // עדכון היסטוריית סטטוסים
  if (changes.statuses !== undefined) {
    if (membership.role !== 'admin') {
      throw new AppError(
        'Only admins can change item statuses.',
        403,
        'INSUFFICIENT_ROLE'
      );
    }


    const statuses = item.statuses;
    const currentStatus = statuses.at(-1);
    const previousStatus = statuses.at(-2);
    const requestedStatus = changes.statuses.at(-1);


    let expectedStatuses = null;


    // אישור הצעה
    if (
      ['user_suggested', 'system_suggested'].includes(currentStatus) &&
      requestedStatus === 'approved'
    ) {
      expectedStatuses = [...statuses, 'approved'];
      fieldsToSet['items.$.approver'] = userId;
    }


    // הוספה לעגלה
    else if (
      currentStatus === 'approved' &&
      requestedStatus === 'in_cart'
    ) {
      expectedStatuses = [...statuses, 'in_cart'];
    }


    // הוצאה מהעגלה
    else if (
      currentStatus === 'in_cart' &&
      previousStatus === 'approved' &&
      requestedStatus === 'approved'
    ) {
      expectedStatuses = statuses.slice(0, -1);
    }


    // החזרה למצב הצעה
    else if (
      currentStatus === 'approved' &&
      ['user_suggested', 'system_suggested'].includes(previousStatus) &&
      requestedStatus === previousStatus
    ) {
      expectedStatuses = statuses.slice(0, -1);
      fieldsToSet['items.$.approver'] = null;
    }


    // בדיקה שהמערך שנשלח מהלקוח אכן תקין
    if (
      !expectedStatuses ||
      expectedStatuses.length !== changes.statuses.length ||
      !expectedStatuses.every(
        (status, index) => status === changes.statuses[index]
      )
    ) {
      throw new AppError(
        'Invalid status transition.',
        409,
        'INVALID_STATUS_TRANSITION'
      );
    }


    editFilter.items.$elemMatch.statuses = statuses;
    fieldsToSet['items.$.statuses'] = expectedStatuses;
  }

  if (Object.keys(fieldsToSet).length === 0) {
    throw new AppError("No fields to update.", 400, "EMPTY_ITEM_UPDATE");
  }

  const updatedList = await ShoppingList.findOneAndUpdate(
    editFilter,
    { $set: fieldsToSet },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updatedList) {
    throw new AppError("Item cannot be edited.", 403, "ITEM_EDIT_DENIED");
  }

  return updatedList.items.find(
    (entry) => String(entry._id) === String(itemId)
  );
}

async function deleteShoppingListItem({
  listId,
  itemId,
  householdId,
  userId,
  membership,
}) {
  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError("Invalid list ID.", 400, "INVALID_LIST_ID");
  }

  if (!mongoose.isObjectIdOrHexString(itemId)) {
    throw new AppError("Invalid item ID.", 400, "INVALID_ITEM_ID");
  }

  const itemFilter = {
    _id: itemId,
    $or: [
      { viewProduct: null },
      { viewProduct: { $size: 0 } },
      { viewProduct: userId },
      { suggester: userId },
    ],
  };
  if (membership.role !== "admin") {
    itemFilter.suggester = userId;
  }

  const result = await ShoppingList.updateOne(
    {
      _id: listId,
      householdId,
      type: { $in: ["current_week", "special"] },
      items: { $elemMatch: itemFilter },
    },
    { $pull: { items: itemFilter } }
  );

  if (result.modifiedCount !== 1) {
    throw new AppError("Item not found.", 404, "ITEM_NOT_FOUND");
  }
}

async function setShoppingListItemInCart({
  listId,
  itemId,
  householdId,
  userId,
  inCart,
}) {
  if (!mongoose.isObjectIdOrHexString(itemId)) {
    throw new AppError("Invalid item ID.", 400, "INVALID_ITEM_ID");
  }

  const visibleItem = {
    _id: itemId,
    $or: [
      { viewProduct: null },
      { viewProduct: { $size: 0 } },
      { viewProduct: userId },
      { suggester: userId },
    ],
  };

  const listFilter = {
    _id: listId,
    householdId,
    type: { $in: ['current_week', 'special'] },
  };
  const list = await ShoppingList.findOne({
    ...listFilter,
    items: { $elemMatch: visibleItem },
  })
    .select({ items: { $elemMatch: visibleItem } })
    .lean();

  const item = list?.items?.[0];

  if (!item) {
    throw new AppError("Item not found.", 404, "ITEM_NOT_FOUND");
  }
  const statuses = item.statuses;
  // const status= item.statuses?.length ? item.statuses : [item.statuses];
  const currentStatus = statuses.at(-1);

  if (inCart && currentStatus !== "approved" && currentStatus !== "in_cart") {
    throw new AppError(
      "Item must be approved first.",
      409,
      "ITEM_NOT_APPROVED"
    );
  }

  if (
    (inCart && currentStatus === "in_cart") ||
    (!inCart && (currentStatus !== "in_cart" || statuses.length === 1))
  ) {
    return item;
  }

  const nextStatus = inCart ? [...statuses, "in_cart"] : statuses.slice(0, -1);

  const updatedList = await ShoppingList.findOneAndUpdate(
    {
      ...listFilter,
      items: {
        $elemMatch: {
          ...visibleItem,
          statuses: item.statuses ?? null,
        },
      },
    },
    {
      $set: {
        "items.$.statuses": nextStatus,
      },
    },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updatedList) {
    throw new AppError(
      "Item changed. Reload the list and try again.",
      409,
      "ITEM_CHANGED"
    );
  }

  return updatedList.items.find(
    (entry) => String(entry._id) === String(itemId)
  );
}

module.exports = {
  addItemToList,
  updateShoppingListItem,
  deleteShoppingListItem,
  setShoppingListItemInCart,
};
