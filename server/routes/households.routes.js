const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const { postHousehold } = require('../controllers/households.controller.js');

const router = express.Router();

router.post('/households', postHousehold);
router.get('/households/:householdId', notImplemented);
router.post('/households/:householdId/invites', notImplemented);
router.post('/invites/accept', notImplemented);
router.post('/households/:householdId/leave', notImplemented);

module.exports = router;