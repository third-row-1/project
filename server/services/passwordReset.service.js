const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
// const User = require('../models/user.model.js');
const User = require('../models/user.model');
const PasswordReset = require('../models/passwordReset.model');
const { AppError } = require('../middleware/error.middleware');
const { sendMail } = require('./mail.service');

const CODE_TTL_MS = 10 * 60 * 1000;      // תוקף הקוד: 10 דקות
const RESEND_COOLDOWN_MS = 60 * 1000;    // שליחה חוזרת: פעם בדקה
const MAX_ATTEMPTS = 5;                  // ניסיונות אימות לכל קוד

// סוד נפרד מה-access token, כדי ש-resetToken לא יתקבל כ-token התחברות
const secret = () => `${process.env.JWT_SECRET}:password-reset`;

const hashCode = (userId, code) =>
  crypto.createHmac('sha256', secret()).update(`${userId}:${code}`).digest('hex');

const normalizeEmail = (e) => (typeof e === 'string' ? e.trim().toLowerCase() : null);
const validEmail = (e) => typeof e === 'string' && /^\S+@\S+\.\S+$/.test(e);
const validPassword = (p) => typeof p === 'string' && p.length >= 8;

// 1. בקשת קוד. תמיד חוזר בהצלחה, גם אם המייל לא קיים
async function requestReset({ email }) {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) throw new AppError('Valid email is required');

  const user = await User.findOne({ email: normalized });
  if (!user) return;

  const existing = await PasswordReset.findOne({ userId: user._id });
  if (existing && Date.now() - existing.lastSentAt.getTime() < RESEND_COOLDOWN_MS) {
    return; // שליחה חוזרת מוקדמת מדי, מתעלמים בשקט
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');

  await PasswordReset.findOneAndUpdate(
    { userId: user._id },
    {
      codeHash: hashCode(user._id, code),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
      attempts: 0,
      lastSentAt: new Date(),
      verified: false,
    },
    { upsert: true }
  );

  try {
    await sendMail({
      to: user.email,
      subject: 'קוד לשחזור סיסמה',
      text: `קוד השחזור שלך: ${code}\nהקוד תקף ל-10 דקות.\nאם לא ביקשת שחזור, ניתן להתעלם מהודעה זו.`,
    });
  } catch (err) {
    console.error('Failed to send reset email:', err.message);
  }
}

// 2. אימות קוד. מחזיר resetToken
async function verifyCode({ email, code }) {
  const invalid = () => new AppError('Invalid or expired code');

  const normalized = normalizeEmail(email);
  if (!validEmail(normalized) || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw invalid();
  }

  const user = await User.findOne({ email: normalized });
  const record = user && (await PasswordReset.findOne({ userId: user._id }));
  if (!record || record.verified || record.expiresAt < new Date()) throw invalid();

  // הגדלת מונה הניסיונות באופן אטומי, עם חסימה אחרי MAX_ATTEMPTS
  const updated = await PasswordReset.findOneAndUpdate(
    { _id: record._id, attempts: { $lt: MAX_ATTEMPTS } },
    { $inc: { attempts: 1 } }
  );
  if (!updated) throw new AppError('Too many attempts, please request a new code', 429);

  const expected = Buffer.from(record.codeHash);
  const actual = Buffer.from(hashCode(user._id, code));
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    throw invalid();
  }

  await PasswordReset.updateOne(
    { _id: record._id },
    { verified: true, expiresAt: new Date(Date.now() + CODE_TTL_MS) }
  );

  const resetToken = jwt.sign(
    { uid: String(user._id), rid: String(record._id), purpose: 'password-reset' },
    secret(),
    { expiresIn: '10m' }
  );
  return { resetToken };
}

// 3. הגדרת סיסמה חדשה. חד-פעמי
async function resetPassword({ resetToken, newPassword }) {
  if (!validPassword(newPassword)) {
    throw new AppError('New password must be at least 8 characters');
  }

  let payload;
  try {
    payload = jwt.verify(resetToken, secret());
  } catch {
    throw new AppError('Invalid or expired reset token', 401);
  }
  if (payload.purpose !== 'password-reset') {
    throw new AppError('Invalid or expired reset token', 401);
  }

  // מחיקה אטומית: אי אפשר להשתמש באותו resetToken פעמיים
  const record = await PasswordReset.findOneAndDelete({
    _id: payload.rid,
    userId: payload.uid,
    verified: true,
    expiresAt: { $gt: new Date() },
  });
  if (!record) throw new AppError('Invalid or expired reset token', 401);

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await User.updateOne({ _id: payload.uid }, { passwordHash });
}

module.exports = { requestReset, verifyCode, resetPassword };