const { randomBytes, createHash } = require("node:crypto");
const { sendMail } = require("./mail.service");
const User = require("../models/user.model.js");
const { AppError } = require("../middleware/error.middleware.js");
const { linkPendingInvitationsToUser } = require("./households.service.js");
async function sendEmailVerification(user) {
    // יצירת אסימון אקראי ומאובטח
    const verificationToken = randomBytes(32).toString("hex");

    // שמירת גיבוב האסימון במסד הנתונים
    const hashedToken = createHash("sha256")
        .update(verificationToken)
        .digest("hex");

    // תוקף האסימון: 24 שעות
    const now = Date.now();
    const expiresAt = new Date(now + 24 * 60 * 60 * 1000);
    const cooldownLimit = new Date(now - 60 * 1000);

    const result = await User.updateOne(
        {
            _id: user._id,
            emailVerified: false,
            $or: [
                { emailVerificationRequestedAt: { $exists: false } },
                { emailVerificationRequestedAt: { $lte: cooldownLimit } },
            ],
        },
        {
            $set: {
                emailVerificationToken: hashedToken,
                emailVerificationExpires: expiresAt,
                emailVerificationRequestedAt: new Date(now),
            },
        }
    );

    if (result.matchedCount !== 1) {
        throw new AppError(
            "Cannot send verification email at this time",
            429,
            "VERIFICATION_RESEND_COOLDOWN"
        );
    }

    const siteUrl = process.env.CLIENT_URL.replace(/\/$/, "");
    const verificationUrl = `${siteUrl}/verify-email?token=${verificationToken}`;

    const subject = "אישור כתובת המייל שלך - Nerd Cart";

    const text = `
שלום ${user.userName}!

תודה שנרשמת ל-Nerd Cart.

כדי להשלים את ההרשמה, יש לאשר את כתובת המייל שלך באמצעות הקישור הבא:

${verificationUrl}

הקישור בתוקף למשך 24 שעות.

צוות Nerd Cart
    `;

    const html = `
        <div dir="rtl" style="font-family: Arial, sans-serif;">
            <h2>ברוכים הבאים ל-Nerd Cart!</h2>
            <p>שלום ${user.userName},</p>
            <p>כדי להשלים את ההרשמה, יש ללחוץ על הכפתור הבא:</p>

            <a href="${verificationUrl}"
               style="
                   display: inline-block;
                   padding: 12px 24px;
                   background-color: #4f6f52;
                   color: white;
                   text-decoration: none;
                   border-radius: 6px;
               ">
                אישור הרשמה
            </a>

            <p>הקישור בתוקף למשך 24 שעות.</p>
            <p>צוות Nerd Cart</p>
        </div>
    `;

    await sendMail({
        to: user.email,
        subject,
        text,
        html,
    });
}
async function verifyEmail(verificationToken) {
    if (!verificationToken) {
        throw new AppError('Verification token is required', 400);
    }

    // יצירת גיבוב לאסימון שהתקבל
    const hashedToken = createHash('sha256')
        .update(verificationToken)
        .digest('hex');

    // חיפוש משתמש עם אסימון תקף שטרם פג תוקפו
    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) {
        throw new AppError(
            'Invalid or expired verification link',
            400
        );
    }

    // חיבור הזמנות קיימות למשתמש
    await linkPendingInvitationsToUser(user);

    // סימון כתובת המייל כמאומתת
    user.emailVerified = true;

    // מחיקת האסימון כדי שלא יהיה אפשר להשתמש בו שוב
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save();

    return {
        message: 'Email verified successfully',
    };
}
module.exports = {
    sendEmailVerification,
    verifyEmail,
};
