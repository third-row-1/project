const router = require('express').Router();
const c = require('../controllers/user.controller.js');
const authMiddleware = require('../middleware/auth.middleware.js');

router.get('/me', c.getMe);
router.patch('/users/me', c.updateMe);
router.put('/users/me/password', c.changePassword);
router.delete('/users/me', c.deleteMe);
router.get('/user/:userId', c.getUserById);
router.patch('/user/last-selected-household/:householdId', authMiddleware, c.lastHousehold);

module.exports = router;