const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const householdSchema = new mongoose.Schema(
  {
    householdId: { type: String, required: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  idUser: { type: String, default: () => randomUUID(), unique: true },
  userName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },

  emailVerified: {
    type: Boolean,
    default: false,
  },

  emailVerificationToken: {
    type: String,
    select: false,
  },

  emailVerificationExpires: {
    type: Date,
    select: false,
  },

  emailVerificationRequestedAt: {
    type: Date,
    select: false,
  },

  householdList: { type: [householdSchema], default: [] },
  passwordHash: {
    type: String,
    required: function () { return !this.googleId; },
    select: false,
  },
  googleId: { type: String, unique: true, sparse: true },
  // Legacy fields are read only during migration on login.
  hashedPassword: { type: String, select: false },
  name: { type: String, select: false },
  authUserId: { type: String },
  dateAccountCreated: { type: Date, default: Date.now },
  lastSelectedHouseholdId: { type: String, default: null }
});

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.hashedPassword;
    delete ret.name;
    delete ret.googleId;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema, "users");
