const { randomBytes, createHash } = require("node:crypto");
const { sendMail } = require("./mail.service");
const User = require("../models/user.model.js");
const { AppError } = require("../middleware/error.middleware.js");
const { linkPendingInvitationsToUser } = require("./households.service.js");
const mongoose = require("mongoose");
const PendingRegistration = require("../models/pendingRegistration.model.js");

async function sendEmailVerification(pendingRegistration) {

    const clientUrl = process.env.CLIENT_URL;

    if (!clientUrl || !clientUrl.trim()) {
        throw new AppError("CLIENT_URL is not configured", 500);
    }

    const siteUrl = clientUrl.trim().replace(/\/$/, "");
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

    const result = await PendingRegistration.updateOne(
        {
            _id: pendingRegistration._id,
            deleteAt: { $gt: new Date(now) },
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
                deleteAt: new Date(now + 7 * 24 * 60 * 60 * 1000),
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

    const verificationUrl = `${siteUrl}/verify-email?token=${verificationToken}`;

    const subject = "אישור כתובת המייל שלך - Nerd Cart";

    const text = `
שלום ${pendingRegistration.userName}!

תודה שנרשמת ל-Nerd Cart.

כדי להשלים את ההרשמה, יש לאשר את כתובת המייל שלך באמצעות הקישור הבא:

${verificationUrl}

הקישור בתוקף למשך 24 שעות.

צוות Nerd Cart
    `;

    const html = `
        <div dir="rtl" style="font-family: Arial, sans-serif;">
            <h2>ברוכים הבאים ל-Nerd Cart!</h2>
            <p>שלום,</p>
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
        to: pendingRegistration.email,
        subject,
        text,
        html,
    });
}


async function verifyEmail(verificationToken) {
    if (
        typeof verificationToken !== "string" ||
        !/^[a-f0-9]{64}$/.test(verificationToken)
    ) {
        throw new AppError("Invalid verification token", 400);
    }

    const hashedToken = createHash("sha256")
        .update(verificationToken)
        .digest("hex");

    return mongoose.connection.transaction(async (session) => {

        const now = new Date();

        // איתור ומחיקת בקשת ההרשמה הזמנית
        const pendingRegistration =
            await PendingRegistration.findOneAndDelete(
                {
                    emailVerificationToken: hashedToken,
                    emailVerificationExpires: { $gt: now },
                    deleteAt: { $gt: now },
                },
                { session }
            ).select("+passwordHash");

        if (!pendingRegistration) {
            throw new AppError(
                "Invalid or expired verification link",
                400
            );
        }

        // בדיקה שלא נוצר בינתיים חשבון עם אותו המייל
        const existingUser = await User.exists({
            email: pendingRegistration.email,
        }).session(session);

        if (existingUser) {
            throw new AppError("Email already exists", 409);
        }

        // יצירת המשתמש
        const [user] = await User.create(
            [
                {
                    userName: pendingRegistration.userName,
                    email: pendingRegistration.email,
                    passwordHash: pendingRegistration.passwordHash,
                },
            ],
            { session }
        );

        // שיוך הזמנות שממתינות למשתמש
        await linkPendingInvitationsToUser(user, session);

        return {
            message: "Email verified successfully",
        };
    });
}

module.exports = {
    sendEmailVerification,
    verifyEmail,
};
