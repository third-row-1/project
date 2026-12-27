
const { sendMail } = require('./mail.service');

async function sendHouseholdInvitationEmail({
    to,
    householdName,
    inviterName,
    isRegistered
}) {
    const siteUrl = process.env.CLIENT_URL;

    const subject = 'הוזמנת להצטרף למשק בית ב-Nerd Cart';

    const text = isRegistered
        ? `
שלום!

${inviterName} הזמין אותך להצטרף למשק הבית "${householdName}" באתר Nerd Cart.

היכנס לאתר כדי לצפות בהזמנה שלך:
${siteUrl}

צוות Nerd Cart
        `
        : `
שלום!

${inviterName} הזמין אותך להצטרף למשק הבית "${householdName}" באתר Nerd Cart.

עדיין אין לך חשבון באתר?
נשמח שתצטרף אלינו!

להרשמה לאתר:
${siteUrl}/register

לאחר ההרשמה תוכל להמשיך לטפל בהזמנה שקיבלת.

צוות Nerd Cart
        `;

    await sendMail({
        to,
        subject,
        text
    });
}

module.exports = { sendHouseholdInvitationEmail };
