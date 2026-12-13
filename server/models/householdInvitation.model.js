const mongoose = require('mongoose');
const { Schema } = mongoose;

const householdInvitationSchema = new Schema({
  householdId: {
    type: Schema.Types.ObjectId,
    ref: 'Household',
    required: true,
  },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
});

householdInvitationSchema.index(
  { householdId: 1, userId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  'HouseholdInvitation',
  householdInvitationSchema,
  'households_invitation'
);