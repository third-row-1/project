const router = require("express").Router();
const c = require("../controllers/auth.controller.js");
const auth = require('../middleware/auth.middleware.js');

router.post("/register", c.register);
router.post("/login", c.login);
router.post("/google", c.loginWithGoogle);
router.post("/forgot-password", c.forgotPassword);
router.post("/verify-reset-code", c.verifyResetCode);
router.post("/reset-password", c.resetPassword);
router.post('/logout', auth, c.logout);

router.post('/verify-email', c.verifyEmail);
router.post('/resend-verification', c.resendEmailVerification);

module.exports = router;