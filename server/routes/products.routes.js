const express = require('express');
const {
  getProducts,
  getProductById,
  postProduct,
} = require('../controllers/products.controller');

const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.get('/products', getProducts);


//חדש
router.get('/products/:productId', getProductById); 
router.post('/products', postProduct);

module.exports = router;