const mongoose = require('mongoose');
const Household = require('../models/household.model.js');
const householdInvitationSchema = require('../models/householdInvitation.model.js');
const User = require('../models/user.model.js');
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

async function inviteUserToHousehold(householdId, email, invitingId) {

  const invitingUser = await User.findById(invitingId);
  if (!invitingUser) throw new AppError('Inviting user not found', 404);
  if (!invitingUser.householdList.some(h => h.householdId.toString() === householdId && h.role === 'admin')) {
    throw new AppError('Inviting user is not an admin of this household', 403);
  }

  //בדיקה עם המשתמש קיים במערכת
  const user = await User.findOne({ email });
  if (!user) throw new AppError('User not found', 404);

  //בדיקה עם הוא לא הוזמן כבר
  const invitation = await householdInvitationSchema.findOne({
    householdId,
    userId: user._id
  });
  if (invitation) throw new AppError('User already invited', 409);

  //בדיקה שהמשק ביית קיים
  const household = await Household.findById(householdId);
  if (!household) throw new AppError('Household not found', 404);

  //בדיקה שהוא לא מחובר למשק בית כבר
  const householdUser = household.users.some(userId => userId.equals(user._id));
  if (householdUser) throw new AppError('User already belongs to this household', 409);

  return householdInvitationSchema.create({
    householdId,
    userId: user._id,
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
    h => h.householdId.toString() === householdId.toString() && h.role === 'admin'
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

async function leaveAndDelete(householdId, userId) {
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
    h => h.householdId.toString() === householdId.toString() && h.role === 'admin'
  );

  if (!isAdmin) {
    throw new AppError('Only admin can delete household', 403);
  }
  const household = await Household.deleteOne({ _id: householdId });

  const user = await User.updateMany(
    { 'householdList.householdId': householdId },
    { $pull: { householdList: { householdId } } }
  );

  return { household, user };
}

async function acceptInvite(userId, householdId) {
  const household = await Household.findById(householdId);
  if (!household) {
    throw new AppError('Household not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const invitation = await householdInvitationSchema.findOne({
    householdId,
    userId
  });

  if (!invitation) {
    throw new AppError('User is not invited to this household', 403);
  }
  const isMember = household.users.some(
  id => id.equals(userId)
);

if (isMember) {
  throw new AppError('User already belongs to this household', 409);
}

  household.users.push(userId);
  await household.save();

  await householdInvitationSchema.deleteOne({ householdId: householdId, userId: userId });

  user.householdList.push({ householdId, role: 'member' });
  await user.save();
  return { household, user };

}

async function deleteInvite(householdId, userId) {
  const household = await Household.findById(householdId);
  if (!household) {
    throw new AppError('Household not found', 404);
  }


  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const invitation = await householdInvitationSchema.findOne({
  householdId,
  userId
});

if (!invitation) {
  throw new AppError('User is not invited to this household', 403);
}
await householdInvitationSchema.deleteOne({
  householdId,
  userId
});
  return { household, user };
}

async function updatePermissions(householdId, userId, updateUser, role) {

  const userData = await User.findById(userId);
  if (!userData) {
    throw new AppError('User not found', 404);
  }

  const userUpdateData = await User.findById(updateUser);
  if (!userUpdateData) {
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

  const isMemberUpdate = householdData.users.some(
    id => id.equals(updateUser)
  );
  if (!isMemberUpdate) {
    throw new AppError('User is not a member of this household', 403);
  }

  const isAdmin = userData.householdList.some(
    h => h.householdId.toString() === householdId.toString() && h.role === 'admin'
  );

  if (!isAdmin) {
    throw new AppError('Only admin can change Permissions', 403);
  }

  if (!['admin', 'member'].includes(role)) {
  throw new AppError('Invalid role', 400);
}
  await User.updateOne(
    { _id: updateUser, 'householdList.householdId': householdId },
    { $set: { 'householdList.$.role': role } }
  );
}
module.exports = { createHousehold, getAllHouseholdsById, leave, inviteUserToHousehold, leaveAndDelete, acceptInvite, deleteInvite, updatePermissions };
