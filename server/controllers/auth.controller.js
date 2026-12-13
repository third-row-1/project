const authService = require('../services/user.service.js');
const asyncHandler = require('../middleware/asyncHandler.js');

exports.register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body ?? {});
  res.status(201).json({ user, token });
});

exports.login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body ?? {});
  res.status(200).json({ user, token });
});

exports.me = (req, res) => {
  res.json({ user: req.user });
};