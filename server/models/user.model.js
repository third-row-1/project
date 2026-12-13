const mongoose = require('mongoose');
const { Schema } = mongoose;

const householdMembershipSchema = new Schema(
  {
    householdId: {
      type: Schema.Types.ObjectId,
      ref: 'Household',
      required: true,
    },
    role: { type: String, enum: ['child', 'adult'], required: true },
  },
  { _id: false }
);

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: { type: String, trim: true },
  householdsList: { type: [householdMembershipSchema], default: [] },
  hashedPassword: { type: String, select: false },
  authUserId: String,
  dateAccountCreated: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema, 'users');