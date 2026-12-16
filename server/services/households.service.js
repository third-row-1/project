const mongoose = require('mongoose');
const Household = require('../models/household.model.js');
const User = require('../models/user.model.js');
const householdInvitationSchema = require('../models/householdInvitation.model.js');
const { AppError } = require('../middleware/error.middleware.js');

function createHousehold({ name, userId }) {
  return mongoose.connection.transaction(async (session) => {
    const [household] = await Household.create(
      [{ name, users: [userId] }],
      { session }
    );

    const result = await User.updateOne(
      { _id: userId },
      {
        $push: {
          householdList: {
            householdId: household._id.toString(),
            role: 'admin',
          },
        },
      },
      { session }
    );

    if (result.matchedCount !== 1) {
      throw new AppError('User no longer exists', 401);
    }

    return household;
  });
}

async function getAllHouseholdsById(userId) {
  const conect = User.findById(userId).select('householdList');
  const invite = householdInvitationSchema.find({ userId });
  const [user, invitations] = await Promise.all([conect, invite]);
  return {
    households: user ? user.householdList : [],
    invitations: invitations
  };
}

module.exports = { createHousehold, getAllHouseholdsById };