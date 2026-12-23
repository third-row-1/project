const express = require('express');
const {
  getProducts,
  getProductById,
  postProduct,
  getProductCategories,
  getProductUnits,
} = require('../controllers/products.controller');

const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();
router.get('/units', getProductUnits);
router.get('/products', getProducts);


//חדש
router.get('/products/:productId', getProductById); 
router.post('/products', postProduct);


// שליפת קטגוריות
router.get('/categories', getProductCategories);

module.exports = router;