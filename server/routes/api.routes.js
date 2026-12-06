const express = require('express');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use(require('./auth.routes.js'));
router.use(require('./users.routes.js'));
router.use(require('./households.routes.js'));
router.use(require('./products.routes.js'));
router.use(require('./shoppingLists.routes.js'));
router.use(require('./checkout.routes.js'));

module.exports = router;