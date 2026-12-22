const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const auth = require('../middleware/auth.middleware.js');
const {
  ROLES,
  requireHouseholdMember,
  requireHouseholdAdmin,
  requireHouseholdRole,
} = require('../middleware/householdAccess.middleware.js');
const { AppError } = require('../middleware/error.middleware.js');
const ShoppingList = require('../models/shoppingList.model.js');
const {
  postShoppingListItem,
  patchShoppingListItem,
  approveShoppingListItem,
  removeShoppingListItem,
  patchShoppingListItemCart,
} = require('../controllers/shoppingListItems.controller.js');
const {
  postShoppingList,
  getShoppingList,
  deleteShoppingList,
  getListsByType,
} = require('../controllers/shoppingLists.controller.js');

const mongoose = require('mongoose');
const router = express.Router();

const householdOfList = async (req) => {
  const list = await ShoppingList.findById(req.params.listId)
    .select('householdId');

  if (!list) {
    throw new AppError('Shopping list not found', 404, 'LIST_NOT_FOUND');
  }

  return list.householdId;
};

const listMember = requireHouseholdRole([], householdOfList);
const listAdmin = requireHouseholdRole([ROLES.ADMIN], householdOfList);
const typedListMember = requireHouseholdRole([], (req) => {
  const { householdId } = req.params;

  if (!mongoose.isObjectIdOrHexString(householdId)) {
    throw new AppError('Invalid household ID.', 400, 'INVALID_HOUSEHOLD_ID');
  }

  return householdId;
});

router.get('/households/:householdId/lists', auth, requireHouseholdMember, getShoppingList);
// שליפת רשימת קניות לפי סוג.
router.get('/households/:householdId/lists/by-type/:type', typedListMember, getListsByType);

router.post('/households/:householdId/lists', auth, requireHouseholdAdmin, postShoppingList);
router.post('/households/:householdId/smart-list/refresh', auth, requireHouseholdAdmin, notImplemented);

router.get('/lists/:listId', auth, listMember, notImplemented);
router.patch('/lists/:listId', auth, listAdmin, notImplemented);
router.delete('/lists/:listId', auth, listAdmin, deleteShoppingList);
// מחיקת מוצר בודד
router.delete('/lists/:listId/items/:itemId', listMember, removeShoppingListItem);

router.post('/lists/:listId/items', auth, listMember, postShoppingListItem);
// עדכון מוצר בודד
router.patch('/lists/:listId/items/:itemId', listMember, patchShoppingListItem);

router.patch('/lists/:listId/items/:itemId/approve', auth, listAdmin, approveShoppingListItem);
router.patch(
  '/lists/:listId/items/:itemId/cart',
  listMember,
  patchShoppingListItemCart
);

module.exports = router;