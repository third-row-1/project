const router = require("express").Router();
const auth = require("../middleware/auth.middleware.js");
const c = require("../controllers/user.controller.js");

router.use(auth); // All the paths here are protected.

router.get("/me", c.getMe);
router.put("/me", c.updateMe);
router.put("/me/password", c.changePassword);
router.delete("/me", c.deleteMe);

module.exports = router;