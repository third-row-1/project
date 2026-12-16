const router = require("express").Router();
const c = require("../controllers/auth.controller.js");

router.post("/register", c.register);
router.post("/login", c.login);
router.post("/forgot-password", c.forgotPassword);
router.post("/verify-reset-code", c.verifyResetCode);
router.post("/reset-password", c.resetPassword);

module.exports = router;