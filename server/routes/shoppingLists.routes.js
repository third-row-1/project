const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

// הרשימות של משק בית
router.get('/households/:householdId/lists', notImplemented);
router.post('/households/:householdId/lists', notImplemented);

// פתיחה, עריכה ומחיקה של רשימה
router.get('/lists/:listId', notImplemented);
router.patch('/lists/:listId', notImplemented);
router.delete('/lists/:listId', notImplemented);

// מילוי הרשימה השבועית לפי החיזוי
router.post('/households/:householdId/smart-list/refresh', notImplemented);

module.exports = router;