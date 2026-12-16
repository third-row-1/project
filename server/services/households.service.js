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
  const conect = User.findById(userId).select('userName householdList');
  const invite = householdInvitationSchema.find({ userId });
  const [user, invitations] = await Promise.all([conect, invite]);

  const households = user
    ? await Promise.all(
        user.householdList.map(async (household) => {
          const householdData = await Household.findById(
            household.householdId
          ).select('name');

          return {
            householdId: household.householdId,
            name: householdData?.name || '',
            role: household.role
          };
        })
      )
    : [];

  const invitationsWithNames = await Promise.all(
    invitations.map(async (invitation) => {
      const householdData = await Household.findById(
        invitation.householdId
      ).select('name');

      return {
        householdId: invitation.householdId,
        name: householdData?.name || ''
      };
    })
  );

  return {
    households,
    invitations: invitationsWithNames
  };
}

module.exports = { createHousehold, getAllHouseholdsById };