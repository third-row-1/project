const router = require("express").Router();
const auth = require("../middleware/auth.middleware.js");
const c = require("../controllers/auth.controller.js");

router.post("/register", c.register);
router.post("/login", c.login);
router.get("/me", auth, c.me);

module.exports = router;