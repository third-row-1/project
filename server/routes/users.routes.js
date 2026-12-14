const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');
const { getUserById } = require('../controllers/user.controller.js');

const router = express.Router();
router.get('/user/:userId', getUserById);
router.patch('/me', notImplemented);

module.exports = router;