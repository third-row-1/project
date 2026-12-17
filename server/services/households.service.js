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

async function leave(householdId, userId) {
  const userData = await User.findById(userId);
  if (!userData) {
    throw new AppError('User not found', 404);
  }

  const householdData = await Household.findById(householdId);
  if (!householdData) {
    throw new AppError('Household not found', 404);
  }

  const isMember = householdData.users.some(
    id => id.equals(userId)
  );
  if (!isMember) {
    throw new AppError('User is not a member of this household', 403);
  }

  const isAdmin = userData.householdList.some(
    h => h.householdId === householdId && h.role === 'admin'
  );
  if (isAdmin) {
    const otherAdmins = await User.countDocuments({
      householdList: {
        $elemMatch: {
          householdId,
          role: 'admin'
        }
      },
      _id: { $ne: userId }
    });
    if (otherAdmins === 0) {
      throw new AppError('Cannot leave as the only admin', 403, 'LAST_ADMIN');
    }
  }
  if (householdData.users.length === 1) {
    throw new AppError('Cannot leave as the last household member', 403, 'LAST_HOUSEHOLD_MEMBER');
  }

  const household = await Household.updateOne(
    { _id: householdId },
    { $pull: { users: userId } }
  );

  const user = await User.updateOne(
    { _id: userId },
    { $pull: { householdList: { householdId } } }
  );
  return { household, user };
}

module.exports = { createHousehold, getAllHouseholdsById, leave };