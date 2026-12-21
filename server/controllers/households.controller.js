const { createHousehold, getAllHouseholdsById, getHouseholdById, leave, inviteUserToHousehold } = require('../services/households.service.js');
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

async function invaiteUser(req, res, next) {
  try {
    const householdId = req.params.householdId;
    const email = req.body.email;
    const invitingId = req.user?._id;
    await inviteUserToHousehold(householdId, email, invitingId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

async function getAllHouseholds(req, res, next) {
  try {
    const userId = req.user?._id;
    const Households = await getAllHouseholdsById(userId);
    return res.status(200).json(Households);
  } catch (error) {
    next(error);
  }
}

async function getHousehold(req, res, next) {
  try {
    const householdId = req.params.householdId;
    const userId = req.user._id;

    const household = await getHouseholdById(
      householdId,
      userId
    );

    return res.status(200).json(household);
  } catch (error) {
    next(error);
  }
}

async function leaveHoseold(req, res, next) {
  try {
    const userId = req.user?._id;
    const householdId = req.params?.householdId;
    await leave(householdId, userId);
    return res.status(200).json({ message: 'Successfully left the household.' });
  }
  catch (error) {
    next(error);
  }
}
module.exports = { postHousehold, getAllHouseholds, getHousehold, invaiteUser, leaveHoseold };