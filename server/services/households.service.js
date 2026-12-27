const mongoose = require('mongoose');
const Household = require('../models/household.model.js');
const householdInvitationSchema = require('../models/householdInvitation.model.js');
const User = require('../models/user.model.js');
const ShoppingList = require('../models/shoppingList.model.js');
const PurchaseHistory = require('../models/purchaseHistory.model.js');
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

    await ShoppingList.create(
      [{
        name: 'רשימה של שבוע שעבר',
        type: 'previous_week',
        householdId: household._id,
        items: []
      }],
      { session }
    );

    await ShoppingList.create(
      [{
        name: 'רשימה שבועית',
        type: 'current_week',
        householdId: household._id,
        items: []
      }],
      { session }
    );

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
  if (!user) {
    throw new AppError(
      'User not found',
      404,
      'INVITED_USER_NOT_FOUND'
    );
  }
  //בדיקה עם הוא לא הוזמן כבר
  const invitation = await householdInvitationSchema.findOne({
    householdId,
    userId: user._id
  });
  if (invitation) {
    throw new AppError(
      'User already invited',
      409,
      'USER_ALREADY_INVITED'
    );
  }
  //בדיקה שהמשק ביית קיים
  const household = await Household.findById(householdId);
  if (!household) throw new AppError('Household not found', 404);

  //בדיקה שהוא לא מחובר למשק בית כבר
  const householdUser = household.users.some(userId => userId.equals(user._id));
  if (householdUser) {
    throw new AppError(
      'User already belongs to this household',
      409,
      'USER_ALREADY_MEMBER'
    );
  }
  return householdInvitationSchema.create({
    householdId,
    userId: user._id,
  });
}

async function getAllHouseholdsById(userId) {
  const connect = User.findById(userId).select('userName householdList lastSelectedHouseholdId');
  const invite = householdInvitationSchema.find({ userId });
  const [user, invitations] = await Promise.all([connect, invite]);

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
        name: householdData?.name || '',
        lastSelectedHouseholdId: user?.lastSelectedHouseholdId || null
      };
    })
  );

  return {
    households,
    invitations: invitationsWithNames
  };
}

async function leave(householdId, userId) {
  return mongoose.connection.transaction(async (session) => {

    const userData = await User.findById(userId)
      .session(session);

    if (!userData) {
      throw new AppError('User not found', 404);
    }

    const householdData = await Household.findById(householdId)
      .session(session);

    if (!householdData) {
      throw new AppError('Household not found', 404);
    }

    const isMember = householdData.users.some(
      id => id.equals(userId)
    );

    if (!isMember) {
      throw new AppError('User is not a member of this household', 403);
    }

    if (householdData.users.length === 1) {
      throw new AppError(
        'Cannot leave as the last household member',
        403,
        'LAST_HOUSEHOLD_MEMBER'
      );
    }

    const isAdmin = userData.householdList.some(
      h => h.householdId.toString() === householdId.toString()
        && h.role === 'admin'
    );

    if (isAdmin) {
      const otherAdmins = await User.countDocuments({
        _id: {
          $in: householdData.users.filter(id => !id.equals(userId))
        },
        householdList: {
          $elemMatch: {
            householdId,
            role: 'admin'
          }
        }
      }).session(session);

      if (otherAdmins === 0) {
        throw new AppError(
          'Cannot leave as the only admin',
          403,
          'LAST_ADMIN'
        );
      }
    }

    const household = await Household.updateOne(
      { _id: householdId, users: userId },
      { $pull: { users: userId } },
      { session }
    );

    const user = await User.updateOne(
      { _id: userId, 'householdList.householdId': householdId },
      { $pull: { householdList: { householdId } } },
      { session }
    );

    if (household.matchedCount !== 1 || user.matchedCount !== 1) {
      throw new AppError('Inconsistent household membership', 409);
    }
    return { household, user };
  });
}

async function leaveAndDelete(householdId, userId) {
  return mongoose.connection.transaction(async (session) => {

    const userData = await User.findById(userId)
      .session(session);

    if (!userData) {
      throw new AppError('User not found', 404);
    }

    const householdData = await Household.findById(householdId)
      .session(session);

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
      h => h.householdId.toString() === householdId.toString()
        && h.role === 'admin'
    );

    if (!isAdmin) {
      throw new AppError('Only admin can delete household', 403);
    }

    const otherAdmins = await User.countDocuments({
      _id: {
        $in: householdData.users.filter(id => !id.equals(userId))
      },
      householdList: {
        $elemMatch: {
          householdId,
          role: 'admin'
        }
      }
    }).session(session);

    if (otherAdmins > 0) {
      throw new AppError(
        'Cannot delete household while other admins exist',
        403,
        'OTHER_ADMINS_EXIST'
      );
    }

    await User.updateMany(
      { 'householdList.householdId': householdId },
      { $pull: { householdList: { householdId } } },
      { session }
    );

    await householdInvitationSchema.deleteMany(
      { householdId },
      { session }
    );

    await ShoppingList.deleteMany(
      { householdId },
      { session }
    );

    await PurchaseHistory.deleteMany(
      { '_id.householdId': householdId },
      { session }
    );

    const result = await Household.deleteOne(
      { _id: householdId },
      { session }
    );

    if (result.deletedCount !== 1) {
      throw new AppError('Household deletion failed', 409);
    }
  });
}

async function acceptInvite(userId, householdId) {
  return mongoose.connection.transaction(async (session) => {


    const household = await Household.findById(householdId)
      .session(session);


    if (!household) {
      throw new AppError('Household not found', 404);
    }


    const user = await User.findById(userId)
      .session(session);


    if (!user) {
      throw new AppError('User not found', 404);
    }


    const invitation = await householdInvitationSchema.findOne({
      householdId,
      userId
    }).session(session);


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
    await household.save({ session });


    user.householdList.push({
      householdId: household._id.toString(),
      role: 'member'
    });
    await user.save({ session });


    await householdInvitationSchema.deleteOne(
      { householdId, userId },
      { session }
    );

    return { household, user };
  });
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
  if (!['admin', 'member'].includes(role)) {
    throw new AppError('Invalid role', 400);
  }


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
    throw new AppError('Target user is not a member of this household', 403);
  }

  const isAdmin = userData.householdList.some(
    h => h.householdId.toString() === householdId.toString()
      && h.role === 'admin'
  );

  if (!isAdmin) {
    throw new AppError('Only admin can change permissions', 403);
  }


  if (userId.toString() === updateUser.toString()) {
    throw new AppError('Cannot change your own permissions', 403);
  }


  const result = await User.updateOne(
    {
      _id: updateUser,
      'householdList.householdId': householdId
    },
    {
      $set: { 'householdList.$.role': role }
    }
  );

  if (result.matchedCount !== 1) {
    throw new AppError('Household membership not found', 409);
  }
}

async function getHouseholdById(householdId, userId) {
  const household = await Household.findById(householdId);

  if (!household) {
    throw new AppError('Household not found', 404);
  }

  const isMember = household.users.some(
    id => id.equals(userId)
  );

  if (!isMember) {
    throw new AppError('User is not a member of this household', 403);
  }

  const users = await User.find({
    _id: { $in: household.users }
  }).select('_id userName householdList');

  const members = users.map(user => {
    const membership = user.householdList.find(
      h => h.householdId === householdId
    );

    if (!membership) {
      throw new AppError('Inconsistent household membership', 500);
    }

    return {
      userId: user._id,
      userName: user.userName,
      role: membership.role
    };
  });

  const isAdmin = members.some(
    member =>
      member.userId.toString() === userId.toString() &&
      member.role === 'admin'
  );

  let invitations = [];

  if (isAdmin) {
    const pendingInvitations = await householdInvitationSchema
      .find({ householdId })
      .populate('userId', 'userName');

    invitations = pendingInvitations
      .filter(invitation => invitation.userId)
      .map(invitation => ({
        userId: invitation.userId._id,
        userName: invitation.userId.userName
      }));
  }

  return {
    householdId: household._id,
    name: household.name,
    members,
    invitations
  };
}

async function removeMember(householdId, adminId, memberId) {
  return mongoose.connection.transaction(async (session) => {

    const householdData = await Household.findById(householdId)
      .session(session);

    if (!householdData) {
      throw new AppError('Household not found', 404);
    }

    const adminData = await User.findById(adminId)
      .session(session);

    if (!adminData) {
      throw new AppError('User not found', 404);
    }

    const isMember = householdData.users.some(
      id => id.equals(adminId)
    );

    if (!isMember) {
      throw new AppError('User is not a member of this household', 403);
    }

    const isAdmin = adminData.householdList.some(
      h => h.householdId.toString() === householdId.toString()
        && h.role === 'admin'
    );

    if (!isAdmin) {
      throw new AppError('Only admin can remove members', 403);
    }

    const memberData = await User.findById(memberId)
      .session(session);

    if (!memberData) {
      throw new AppError('Target user not found', 404);
    }

    if (memberData._id.equals(adminId)) {
      throw new AppError('Cannot remove yourself', 403);
    }

    const isTargetMember = householdData.users.some(
      id => id.equals(memberId)
    );

    if (!isTargetMember) {
      throw new AppError('Target user is not a member of this household', 403);
    }

    const household = await Household.updateOne(
      { _id: householdId, users: memberId },
      { $pull: { users: memberId } },
      { session }
    );

    const user = await User.updateOne(
      { _id: memberId, 'householdList.householdId': householdId },
      { $pull: { householdList: { householdId } } },
      { session }
    );

    if (household.matchedCount !== 1 || user.matchedCount !== 1) {
      throw new AppError('Inconsistent household membership', 409);
    }
  });
}
module.exports = { createHousehold, getAllHouseholdsById, getHouseholdById, leave, inviteUserToHousehold, leaveAndDelete, acceptInvite, deleteInvite, updatePermissions, removeMember };
