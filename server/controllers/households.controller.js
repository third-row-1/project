const { createHousehold, inviteUserToHousehold } = require('../services/households.service.js');

async function postHousehold(req, res, next) {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const name = req.body?.name;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Household name is required.' });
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
    const  householdId  = req.params.householdId;
    const  email = req.body.email;
    const invitingId = req.user?._id;
    await inviteUserToHousehold(householdId, email, invitingId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

module.exports = { postHousehold, invaiteUser };
