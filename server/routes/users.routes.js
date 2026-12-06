const express = require('express');
const notImplemented = require('../middleware/notImplemented.js');

const router = express.Router();

router.get('/me', notImplemented);   // שליפת פרטי הפרופיל
router.patch('/me', notImplemented); // עדכון שם, מייל או טלפון

module.exports = router;