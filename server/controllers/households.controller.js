const { createHousehold, getAllHouseholdsById, leave, inviteUserToHousehold, leaveAndDelete, acceptInvite, updatePermissions, deleteInvite, removeMember } = require('../services/households.service.js');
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
    const households = await getAllHouseholdsById(userId);
    return res.status(200).json(households);
  } catch (error) {
    next(error);
  }
}

<<<<<<< HEAD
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
=======
async function leaveHousehold(req, res, next) {
>>>>>>> origin/dev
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
<<<<<<< HEAD
module.exports = { postHousehold, getAllHouseholds, getHousehold, invaiteUser, leaveHoseold };
=======

async function leaveAndDeleteHousehold(req, res, next) {
  try {
    const userId = req.user?._id;
    const householdId = req.params?.householdId;
    await leaveAndDelete(householdId, userId);
    return res.status(200).json({ message: 'Successfully left and deleted the household.' });
  }
  catch (error) {
    next(error);
  }
}

async function accept(req, res, next) {
  try {
    const userId = req.user?._id;
    const householdId = req.params?.householdId;
    await acceptInvite(userId, householdId)
    return res.status(200).json({ message: 'Successfully you join to the household.' });
  }
  catch (error) {
    next(error);
  }
}

async function deleteinvite(req, res, next) {
  try {
    const userId = req.user?._id;
    const householdId = req.params?.householdId;
    await deleteInvite(householdId, userId)
    return res.status(200).json({ message: 'Successfully deleted the invaite' });
  }
  catch (error) {
    next(error);
  }
}

async function permissions(req, res, next) {
  try {
    const userId = req.user?._id;
    const householdId = req.params?.householdId;
    const updateUser = req.params?.updateUser;
    const role = req.body?.role;
    await updatePermissions(householdId, userId, updateUser, role)
    return res.status(200).json({ message: 'Successfully updated the permissions' });
  }
  catch (error) {
    next(error);
  }
}

async function removeHouseholdMember(req, res, next) {
  try {
    const adminId = req.user._id;
    const { householdId, memberId } = req.params;
    await removeMember(householdId, adminId, memberId);
    return res.status(200).json({
      message: 'Member removed successfully'
    });
  } catch (error) {
    next(error);
  }
}
module.exports = { postHousehold, getAllHouseholds, invaiteUser, leaveHousehold, leaveAndDeleteHousehold, accept, deleteinvite, permissions, removeHouseholdMember };
>>>>>>> origin/dev
