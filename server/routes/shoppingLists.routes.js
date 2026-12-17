const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const {
  postShoppingListItem,
  patchShoppingListItem,
} = require('../controllers/shoppingListItems.controller.js');
const { postShoppingList, getShoppingList } = require('../controllers/shoppingLists.controller.js');

const router = express.Router();

router.get('/households/:householdId/lists', getShoppingList);
router.post('/households/:householdId/lists', postShoppingList);

router.get('/lists/:listId', notImplemented);
router.patch('/lists/:listId', notImplemented);
router.delete('/lists/:listId', notImplemented);

router.post('/households/:householdId/smart-list/refresh', notImplemented);
router.post('/lists/:listId/items', postShoppingListItem);
router.patch('/lists/:listId/items/:itemId', patchShoppingListItem);
module.exports = router;