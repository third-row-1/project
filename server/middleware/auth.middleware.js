const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");
// const { AppError } = require("./errorHandler");
const { AppError } = require("./error.middleware");

module.exports = async function auth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) throw new AppError("Missing token", 401);

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new AppError("Invalid or expired token", 401);
    }

    const user = await User.findById(payload.sub);
    if (!user) throw new AppError("User no longer exists", 401);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};