const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const { postHousehold, getAllHouseholds, leaveHoseold } = require('../controllers/households.controller.js');
const auth = require('../middleware/auth.middleware.js');
const { invaiteUser, postHousehold, getAllHouseholds } = require('../controllers/households.controller.js');

const router = express.Router();


router.post('/households', postHousehold);                     // יצירת משק בית
router.get('/householdsById/:householdId', notImplemented);         // הצגת פרטי משק הבית
router.post('/households/:householdId/invitations',auth, invaiteUser); // יצירת הזמנה
router.post('/invites/accept', notImplemented);                 // קבלת הזמנה
router.post('/households/:householdId/leave', leaveHoseold);  // עזיבת משק בית
router.get('/households/:userId', auth, getAllHouseholds);

module.exports = router;