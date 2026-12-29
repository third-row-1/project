const mongoose = require("mongoose");

const pendingRegistrationSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
  emailVerificationToken: {
    type: String,
    select: false,
  },
  emailVerificationExpires: {
    type: Date,
  },
  emailVerificationRequestedAt: {
    type: Date,
  },
  deleteAt: {
    type: Date,
    required: true,
  },
});

pendingRegistrationSchema.index(
  { deleteAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model(
  "PendingRegistration",
  pendingRegistrationSchema,
  "pendingRegistrations"
);