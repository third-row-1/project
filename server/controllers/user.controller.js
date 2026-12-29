const authService = require('../services/user.service.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const { closeShoppingListStreams } = require('../services/shoppingListEvents.service.js');

exports.getMe = (req, res) => {
  res.json({ user: req.user });
};

exports.updateMe = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user, req.body ?? {});
  res.json({ user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body ?? {});
  res.json({ message: 'Password updated' });
});

exports.deleteMe = asyncHandler(async (req, res) => {
  await authService.deleteUser(req.user._id);
  closeShoppingListStreams({ userId: req.user._id });
  res.status(204).send();
});

exports.getUserById = asyncHandler(async (req, res, next) => {
  try {
    const user = await authService.getById(req.params.userId);
    res.json(user);
  } catch (error) {
    next(error);
  }
})

exports.lastHousehold = asyncHandler(async (req, res) => {
  await authService.saveLastHousehold(req.user._id, req.params.householdId);
  res.status(204).send();
});
