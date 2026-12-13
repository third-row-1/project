const express = require('express');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', require('./auth.routes.js'));
router.use('/users', require('./users.routes.js'));
router.use(require('./households.routes.js'));
router.use(require('./products.routes.js'));
router.use(require('./shoppingLists.routes.js'));
router.use(require('./checkout.routes.js'));

module.exports = router;