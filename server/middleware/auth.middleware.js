const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");
// const { AppError } = require("./errorHandler");
const { AppError } = require("./error.middleware");
const { isTokenRevoked } = require('../services/tokenRevocation.service.js');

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

    if (!Number.isFinite(payload?.exp)) {
  throw new AppError('Invalid or expired token', 401);
}

if (await isTokenRevoked(token)) {
  throw new AppError('Token has been revoked', 401, 'TOKEN_REVOKED');
}

    const user = await User.findById(payload.sub);
    if (!user) throw new AppError("User no longer exists", 401);

    req.user = user;
    req.authToken = token;
    req.authTokenExpiresAt = new Date(payload.exp * 1000);
    next();
  } catch (err) {
    next(err);
  }
};