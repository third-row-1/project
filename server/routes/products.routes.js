const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.get('/products', notImplemented);
router.post('/products', notImplemented);

module.exports = router;