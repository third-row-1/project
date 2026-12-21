const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const { postHousehold, getAllHouseholds,getHousehold, leaveHoseold, invaiteUser } = require('../controllers/households.controller.js');
const auth = require('../middleware/auth.middleware.js');

const router = express.Router();


router.post('/households', postHousehold);                     // יצירת משק בית
router.get('/households/:householdId', getHousehold);         // הצגת פרטי משק הבית
router.post('/households/:householdId/invitations', auth, invaiteUser); // יצירת הזמנה
router.post('/invites/accept', notImplemented);                 // קבלת הזמנה
router.post('/households/:householdId/leave', notImplemented);  // עזיבת משק בית
router.get('/households', auth, getAllHouseholds);

module.exports = router;