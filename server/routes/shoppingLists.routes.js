const express = require('express');
const uploadReceipt = require('../middleware/uploadReceipt.middleware.js');
const { analyzeReceiptHandler, applyReceiptHandler } = require('../controllers/receipts.controller.js');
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
} = require('../controllers/shoppingListItems.controller.js');
const {
  postShoppingList,
  getShoppingList,
  deleteShoppingList,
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

const listMember = requireHouseholdRole([], householdOfList);
const listAdmin = requireHouseholdRole([ROLES.ADMIN], householdOfList);

router.get('/households/:householdId/lists', auth, requireHouseholdMember, getShoppingList);
router.post('/households/:householdId/lists', auth, requireHouseholdAdmin, postShoppingList);
router.post('/households/:householdId/smart-list/refresh', auth, requireHouseholdAdmin, notImplemented);
router.post('/households/:householdId/receipts/analyze', auth, requireHouseholdMember, uploadReceipt, analyzeReceiptHandler);
router.post('/households/:householdId/receipts/apply', auth, requireHouseholdAdmin, applyReceiptHandler);

router.get('/lists/:listId', auth, listMember, notImplemented);
router.patch('/lists/:listId', auth, listAdmin, notImplemented);
router.delete('/lists/:listId', auth, listAdmin, deleteShoppingList);

router.post('/lists/:listId/items', auth, listMember, postShoppingListItem);
router.patch('/lists/:listId/items/:itemId', patchShoppingListItem);
router.patch('/lists/:listId/items/:itemId/approve', auth, listAdmin, approveShoppingListItem);

module.exports = router;