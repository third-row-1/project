const { createHousehold } = require('../services/households.service.js');
const { AppError } = require('../middleware/error.middleware.js');
async function postHousehold(req, res, next) {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return next(new AppError('Authentication required.', 401, 'AUTHENTICATION_REQUIRED'));
    }

    const name = req.body?.name;

    if (typeof name !== 'string' || !name.trim()) {
      return next(new AppError('Household name is required.', 400, 'INVALID_HOUSEHOLD_NAME'));
    }

    const household = await createHousehold({
      name: name.trim(),
      userId,
    });

    return res.status(201).json(household);
  } catch (error) {
    next(error);
  }
}

module.exports = { postHousehold };