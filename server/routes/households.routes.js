const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const { postHousehold, getAllHouseholds,getHousehold, invaiteUser, leaveAndDeleteHousehold, leaveHousehold, accept,decline, deleteinvite, permissions, removeHouseholdMember } = require('../controllers/households.controller.js');
const auth = require('../middleware/auth.middleware.js');
const router = express.Router();


router.post('/households', postHousehold);                     // יצירת משק בית
router.get('/households/:householdId', getHousehold);         // הצגת פרטי משק הבית
router.post('/households/:householdId/invitations', auth, invaiteUser); // יצירת הזמנה
router.post('/invites/:householdId/accept', accept);                 // קבלת הזמנה
router.post('/households/:householdId/leave', leaveHousehold);  // עזיבת משק בית
router.get('/households', auth, getAllHouseholds);
router.delete('/households/:householdId',  leaveAndDeleteHousehold);  // מחיקת משק בית
router.delete(
    '/households/:householdId/invitations/:invitationId',
    deleteinvite
  );
router.patch('/households/:householdId/permissions/:updateUser', permissions)
router.delete('/households/:householdId/members/:memberId', removeHouseholdMember);
router.post('/invites/:householdId/decline', auth, decline);
module.exports = router;