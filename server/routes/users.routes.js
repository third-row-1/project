const router = require('express').Router();
const c = require('../controllers/user.controller.js');

router.get('/me', c.getMe);
router.patch('/users/me', c.updateMe);
router.put('/users/me/password', c.changePassword);
router.delete('/users/me', c.deleteMe);
router.get('/user/:userId', c.getUserById);

module.exports = router;