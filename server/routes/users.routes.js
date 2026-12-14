const router = require("express").Router();
const auth = require("../middleware/auth.middleware.js");
const c = require("../controllers/user.controller.js");

router.get("/me", auth, c.getMe);
router.patch("/me", auth, c.updateMe);
router.put("/users/me/password", auth, c.changePassword);
router.delete("/users/me", auth, c.deleteMe);

module.exports = router;