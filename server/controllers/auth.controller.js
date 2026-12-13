const userService = require("../services/user.service.js");

exports.register = async (req, res, next) => {
  try {
    const { user, token } = await userService.register(req.body);
    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { user, token } = await userService.login(req.body);
    res.json({ user, token });
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => res.json({ user: req.user });