const mongoose = require('mongoose');
const ShoppingList = require('../models/shoppingList.model.js');
const { AppError } = require('../middleware/error.middleware.js');
const {
  ROLES,
  requireHouseholdRole,
} = require('../middleware/householdAccess.middleware.js');
const { saveCheckoutHistory } = require('../services/checkout.service.js');

const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const {
  checkoutHistory,
  checkCheckout
} = require('../controllers/checkout.controller.js');

const router = express.Router();

const checkoutAdmin = requireHouseholdRole([ROLES.ADMIN], async (req) => {
  const { listId } = req.params;

  if (!mongoose.isObjectIdOrHexString(listId)) {
    throw new AppError('Invalid list ID.', 400, 'INVALID_LIST_ID');
  }

  const list = await ShoppingList.findOne({
    _id: listId,
    householdId: req.params.householdId,
  })
    .select('householdId')
    .lean();

  if (!list) {
    throw new AppError('Shopping list not found.', 404, 'LIST_NOT_FOUND');
  }

  return list.householdId;
});

router.post('/households/:householdId/smart-list/refresh', notImplemented);
router.post('/households/:householdId/lists/:listId/checkout', checkoutAdmin, checkoutHistory);
router.get(
  '/households/:householdId/lists/:listId/checkout/validate',
  checkoutAdmin,
  checkCheckout
);
module.exports = router;

