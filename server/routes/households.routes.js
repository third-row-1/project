const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
<<<<<<< HEAD
const { postHousehold, getAllHouseholds,getHousehold, leaveHoseold, invaiteUser } = require('../controllers/households.controller.js');
=======
const { postHousehold, getAllHouseholds, invaiteUser, leaveAndDeleteHousehold, leaveHousehold, accept, deleteinvite, permissions, removeHouseholdMember } = require('../controllers/households.controller.js');
>>>>>>> origin/dev
const auth = require('../middleware/auth.middleware.js');

const router = express.Router();


router.post('/households', postHousehold);                     // יצירת משק בית
router.get('/households/:householdId', getHousehold);         // הצגת פרטי משק הבית
router.post('/households/:householdId/invitations', auth, invaiteUser); // יצירת הזמנה
router.post('/invites/:householdId/accept', accept);                 // קבלת הזמנה
router.post('/households/:householdId/leave', leaveHousehold);  // עזיבת משק בית
router.get('/households', auth, getAllHouseholds);
router.delete('/households/:householdId',  leaveAndDeleteHousehold);  // מחיקת משק בית
router.delete('/households/:householdId/invitations',  deleteinvite);  // מחיקת הזמנה 
router.patch('/households/:householdId/permissions/:updateUser', permissions)
router.delete('/households/:householdId/members/:memberId', removeHouseholdMember);

module.exports = router;