const express = require('express');
const { getProducts } = require('../controllers/products.controller.js');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.get('/products', getProducts);
router.post('/products', notImplemented);

module.exports = router;