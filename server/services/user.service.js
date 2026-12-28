const { randomUUID } = require('node:crypto');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");
const Household = require("../models/household.model.js");
const { validEmail } = require("../utils/emailValidation.js");
const { AppError } = require("../middleware/error.middleware");

const {
  linkPendingInvitationsToUser
} = require('./households.service');
const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), idUser: user.idUser }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d", jwtid: randomUUID(),
  });

const validPassword = (p) => typeof p === "string" && p.length >= 8;


async function register({ userName, email, password }) {
  if (!userName) {
    throw new AppError("Username is required", 400);
  }

  if (!validEmail(email)) {
    throw new AppError("Invalid email address", 400);
  }

  if (!validPassword(password)) {
    throw new AppError("Password must be at least 8 characters");
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.findOne({ email: normalizedEmail })) {
    throw new AppError("Email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    userName,
    email: normalizedEmail,
    passwordHash
  });

  // חיבור הזמנות קיימות למשתמש החדש
  await linkPendingInvitationsToUser(user);

  return {
    user,
    token: signToken(user)
  };
}

async function login({ email, password }) {
  if (!validEmail(email)) {
    throw new AppError("Invalid email address", 400);
  }

  if (typeof password !== "string" || !password) {
    throw new AppError("Password is required", 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select("+passwordHash +hashedPassword +name");
  const passwordHash = user?.passwordHash ?? user?.hashedPassword;
  if (typeof passwordHash !== "string" || !(await bcrypt.compare(password, passwordHash))) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.passwordHash) {
    const userName = user.userName ?? user.name;
    const result = await User.updateOne(
      { _id: user._id, passwordHash: null, hashedPassword: passwordHash },
      {
        $set: { passwordHash, userName, idUser: user.idUser },
        $unset: { hashedPassword: "" },
      }
    );

    if (result.matchedCount !== 1) {
      throw new AppError("Please sign in again", 401);
    }

    user.userName = userName;
  }

  return { user, token: signToken(user) };
}

async function updateProfile(user, { userName }) {
  if (userName !== undefined) user.userName = userName;
  await user.save();
  return user;
}

async function changePassword(userId, { oldPassword, newPassword }) {
  if (!validPassword(newPassword)) throw new AppError("New password must be at least 8 characters");
  const user = await User.findById(userId).select("+passwordHash");
  if (!(await bcrypt.compare(oldPassword || "", user.passwordHash))) {
    throw new AppError("Old password is incorrect", 401);
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
}

async function deleteUser(userId) {
  await User.findByIdAndDelete(userId);
}

function getById(userId) {
  return User.findById(userId);
}

async function saveLastHousehold(userId, householdId) {
  if (!/^[a-fA-F0-9]{24}$/.test(householdId)) {
    throw new AppError("Invalid household ID", 400);
  }
  const household = await Household.exists({
    _id: householdId,
    users: userId
  });
  if (!household) {
    throw new AppError("User is not a member of this household", 403);
  }
  const result = await User.updateOne(
    {
      _id: userId,
      "householdList.householdId": householdId
    },
    {
      $set: { lastSelectedHouseholdId: householdId }
    }
  );
  if (result.matchedCount !== 1) {
    throw new AppError("Household membership not found", 403);
  }
}

module.exports = { register, login, loginWithGoogle, updateProfile, changePassword, deleteUser, getById, saveLastHousehold };
