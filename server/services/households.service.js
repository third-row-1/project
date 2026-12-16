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
function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function inviteUserToHousehold(householdId, email) {

  //בדיקה עם המשתמש קיים במערכת
  const user = await User.findOne({ email });
  if (!user) throw createError('User not found', 404);
  
  //בדיקה עם הוא לא הוזמן כבר
  const invitation = await householdInvitationSchema.findOne({
    householdId,
    userId: user._id
  });
  if (invitation) throw createError('User already invited', 409);
  
  //בדיקה שהמשק ביית קיים
  const household = await Household.findById(householdId);
  if (!household) throw createError('Household not found', 404);

  //בדיקה שהוא לא מחובר למשק בית כבר
  const householdUser = household.users.some(userId => userId.equals(user._id));
  if (householdUser) throw createError('User already belongs to this household', 409);

  return householdInvitationSchema.create({
    householdId,
    userId: user._id,
  });
}

module.exports = { createHousehold, inviteUserToHousehold };