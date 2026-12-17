const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const { postHousehold, getAllHouseholds, leaveHoseold } = require('../controllers/households.controller.js');
const auth = require('../middleware/auth.middleware.js');

const router = express.Router();

router.post('/households', postHousehold);
router.get('/householdsById/:householdId', notImplemented);
router.post('/households/:householdId/invites', notImplemented);
router.post('/invites/accept', notImplemented);
router.post('/households/:householdId/leave', leaveHoseold);
router.get('/households/:userId', auth, getAllHouseholds);

module.exports = router;