const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.get('/me', notImplemented);
router.patch('/me', notImplemented);

module.exports = router;