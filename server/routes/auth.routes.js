const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.post('/auth/register', notImplemented);
router.post('/auth/login', notImplemented);

module.exports = router;