const authService = require('../services/user.service.js');
const asyncHandler = require('../middleware/asyncHandler.js');
const resetService = require('../services/passwordReset.service.js');
const { revokeToken } = require('../services/tokenRevocation.service.js');
const { closeShoppingListStreams } = require('../services/shoppingListEvents.service.js');

exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body ?? {});

  res.status(201).json(result);
});
exports.verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body ?? {};

  const result = await authService.verifyEmail(token);

  res.status(200).json({
    success: true,
    ...result,
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body ?? {});
  res.status(200).json({ user, token });
});

exports.loginWithGoogle = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginWithGoogle(req.body ?? {});
  res.status(200).json({ user, token });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  await resetService.requestReset(req.body ?? {});
  res.json({ success: true });
});

exports.verifyResetCode = asyncHandler(async (req, res) => {
  const { resetToken } = await resetService.verifyCode(req.body ?? {});
  res.json({ success: true, resetToken });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  await resetService.resetPassword(req.body ?? {});
  res.json({ success: true });
});

exports.logout = asyncHandler(async (req, res) => {
  await revokeToken(req.authToken, req.authTokenExpiresAt);
  closeShoppingListStreams({ token: req.authToken });
  return res.status(204).send();
});

exports.resendEmailVerification = asyncHandler(async (req, res) => {
  const result = await authService.resendEmailVerification(
    req.body ?? {}
  );

  res.status(200).json(result);
});