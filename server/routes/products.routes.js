const express = require('express');
const { getProducts, getProductById } = require('../controllers/products.controller.js');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.get('/products', getProducts);
router.post('/products', notImplemented);

//חדש
router.get('/products/:productId', getProductById);

module.exports = router;