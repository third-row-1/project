const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.post('/households/:householdId/smart-list/refresh', notImplemented);
router.post('/lists/:listId/checkout', notImplemented);

module.exports = router;

router.post('/households/:householdId/smart-list/refresh', notImplemented);
router.post('/lists/:listId/checkout', notImplemented);