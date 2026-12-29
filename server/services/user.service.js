const { randomUUID } = require('node:crypto');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");
const Household = require("../models/household.model.js");
const { validEmail } = require("../utils/emailValidation.js");
const { AppError } = require("../middleware/error.middleware");
const PendingRegistration = require("../models/pendingRegistration.model.js");

const {
  linkPendingInvitationsToUser
} = require('./households.service');
const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), idUser: user.idUser }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d", jwtid: randomUUID(),
  });

const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client();

const validPassword = (p) => typeof p === "string" && p.length >= 8;
const {
  sendEmailVerification,
  verifyEmail: verifyEmailToken,
} = require('./emailVerification.service');


async function register({ userName, email, password }) {
  if (typeof userName !== "string" || !userName.trim()) {
    throw new AppError("Username is required", 400);
  }

  if (!validEmail(email)) {
    throw new AppError("Invalid email address", 400);
  }

  if (!validPassword(password)) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.exists({ email: normalizedEmail })) {
    throw new AppError("Email already exists", 409);
  }

  // מחיקת בקשת הרשמה ישנה שפג תוקפה
  await PendingRegistration.deleteOne({
    email: normalizedEmail,
    deleteAt: { $lte: new Date() },
  });

  // בדיקה אם כבר קיימת בקשת הרשמה פעילה
  if (await PendingRegistration.exists({ email: normalizedEmail })) {
    throw new AppError(
      "Registration is already pending",
      409,
      "REGISTRATION_PENDING"
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const pendingRegistration = await PendingRegistration.create({
    userName: userName.trim(),
    email: normalizedEmail,
    passwordHash,
    deleteAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  await sendEmailVerification(pendingRegistration);

  return {
    message: "Verification email sent successfully",
  };
}

async function resendEmailVerification({ email, password }) {
  if (!validEmail(email)) {
    throw new AppError("Invalid email address", 400);
  }

  if (typeof password !== "string" || !password) {
    throw new AppError("Password is required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  const pendingRegistration = await PendingRegistration.findOne({
    email: normalizedEmail,
    deleteAt: { $gt: new Date() },
  }).select("+passwordHash");

  if (
    !pendingRegistration ||
    !(await bcrypt.compare(
      password,
      pendingRegistration.passwordHash
    ))
  ) {
    throw new AppError(
      "Invalid registration details or expired request",
      401,
      "INVALID_PENDING_REGISTRATION"
    );
  }

  if (await User.exists({ email: normalizedEmail })) {
    throw new AppError("Email already exists", 409);
  }

  await sendEmailVerification(pendingRegistration);

  return {
    message: "Verification email sent successfully",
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

  if (typeof passwordHash !== "string" ||
    !(await bcrypt.compare(password, passwordHash))) {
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

async function verifyGoogleCredential(credential) {
  if (typeof credential !== "string" || !credential) {
    throw new AppError("Google credential is required");
  }

  // בלי ה-audience הספרייה מדלגת על הבדיקה שהטוקן הונפק לאתר שלנו
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new AppError("Missing GOOGLE_CLIENT_ID environment variable", 500);
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (err) {
    console.error("Google verify failed:", err.message.slice(0, 200));
    throw new AppError("Invalid Google credential", 401, "INVALID_GOOGLE_CREDENTIAL");
  }

  if (!payload.email || !payload.email_verified) {
    throw new AppError("Google email is not verified", 401, "INVALID_GOOGLE_CREDENTIAL");
  }

  return payload;
}

async function loginWithGoogle({ credential, password }) {
  const { sub, email, name } = await verifyGoogleCredential(credential);

  const linkedUser = await User.findOne({ googleId: sub });
  if (linkedUser) return { user: linkedUser, token: signToken(linkedUser) };

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    if (existingUser.googleId) {
      throw new AppError("Email is linked to another Google account", 409, "GOOGLE_ACCOUNT_CONFLICT");
    }
    if (!password) {
      throw new AppError("Password is required to link Google", 409, "GOOGLE_LINK_REQUIRED");
    }

    // login בודק את הסיסמה וזורק 401 אם היא שגויה
    const { user, token } = await login({ email: normalizedEmail, password });
    user.googleId = sub;
    await user.save();
    return { user, token };
  }

  const user = await User.create({
    userName: name?.trim() || normalizedEmail.split("@")[0],
    email: normalizedEmail,
    googleId: sub,
  });

  await linkPendingInvitationsToUser(user);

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
  if (!user.passwordHash) {
    throw new AppError("This account has no password yet", 409, "PASSWORD_NOT_SET");
  }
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

module.exports = {
  register,
  login,
  loginWithGoogle,
  updateProfile,
  changePassword,
  deleteUser,
  getById,
  saveLastHousehold,
  verifyEmail: verifyEmailToken,
  resendEmailVerification,
};