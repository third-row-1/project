const express = require('express');
const mongoose = require('mongoose');
const notImplemented = require('../middleware/notImplemented.js');
const uploadReceipt = require('../middleware/uploadReceipt.middleware.js');
const { analyzeReceiptHandler } = require('../controllers/receipts.controller.js');
const auth = require('../middleware/auth.middleware.js');
const {
  ROLES,
  requireHouseholdMember,
  requireHouseholdAdmin,
  requireHouseholdRole,
} = require('../middleware/householdAccess.middleware.js');
const { AppError } = require('../middleware/error.middleware.js');
const ShoppingList = require('../models/shoppingList.model.js');
const { streamShoppingListEvents } = require('../services/shoppingListEvents.service.js');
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
  getShoppingListById,
  deleteShoppingList,
  getListsByType,
  postSpecialShoppingList,
  postRefreshSystemSuggestions,
} = require('../controllers/shoppingLists.controller.js');

const router = express.Router();

const householdOfList = async (req) => {
  const list = await ShoppingList.findById(req.params.listId)
    .select('householdId');

  if (!list) {
    throw new AppError('Shopping list not found', 404, 'LIST_NOT_FOUND');
  }

  return list.householdId;
};

const validatedHouseholdId = (req) => {
  const { householdId } = req.params;

  if (!mongoose.isObjectIdOrHexString(householdId)) {
    throw new AppError('Invalid household ID.', 400, 'INVALID_HOUSEHOLD_ID');
  }

  return householdId;
};

const listMember = requireHouseholdRole([], householdOfList);
const listAdmin = requireHouseholdRole([ROLES.ADMIN], householdOfList);
const typedListMember = requireHouseholdRole([], validatedHouseholdId);
const specialListAdmin = requireHouseholdRole([ROLES.ADMIN], validatedHouseholdId);

router.get('/households/:householdId/lists', auth, requireHouseholdMember, getShoppingList);
router.get('/households/:householdId/list-events', typedListMember, streamShoppingListEvents);
// שליפת רשימת קניות לפי סוג.
router.get('/households/:householdId/lists/by-type/:type', typedListMember, getListsByType);

router.post('/households/:householdId/lists', auth, requireHouseholdAdmin, postShoppingList);
router.post('/households/:householdId/lists/special', specialListAdmin, postSpecialShoppingList);
router.post('/households/:householdId/receipts/analyze', auth, requireHouseholdAdmin, uploadReceipt, analyzeReceiptHandler);
router.post(
    '/households/:householdId/smart-list/refresh',
    auth,
    typedListMember,
    postRefreshSystemSuggestions
);
router.get('/lists/:listId', listMember, getShoppingListById);
router.patch('/lists/:listId', auth, listAdmin, notImplemented);
router.delete('/lists/:listId', auth, listAdmin, deleteShoppingList);
// מחיקת מוצר בודד
router.delete('/lists/:listId/items/:itemId', listMember, removeShoppingListItem);

router.post('/lists/:listId/items', auth, listMember, postShoppingListItem);
// עדכון מוצר בודד
router.patch('/lists/:listId/items/:itemId', listMember, patchShoppingListItem);

router.patch('/lists/:listId/items/:itemId/approve', auth, listAdmin, approveShoppingListItem);
//הוספה לעגלה-סימון
// router.patch(
//   '/lists/:listId/items/:itemId/cart',
//   listAdmin,
//   patchShoppingListItemCart
// );

module.exports = router;
