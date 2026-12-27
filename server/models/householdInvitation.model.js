const mongoose = require('mongoose');
const { Schema } = mongoose;

const householdInvitationSchema = new Schema({
    householdId: {
        type: Schema.Types.ObjectId,
        ref: 'Household',
        required: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'declined'],
        default: 'pending',
    },
    dateCreated: {
        type: Date,
        default: Date.now,
    },
});

householdInvitationSchema.index(
  { householdId: 1, email: 1 },
  {
      unique: true,
      partialFilterExpression: { status: 'pending' }
  }
);

module.exports = mongoose.model(
    'HouseholdInvitation',
    householdInvitationSchema,
    'household_invitation'
);
