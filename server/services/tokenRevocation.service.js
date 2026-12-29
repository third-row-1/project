const { createHash } = require('node:crypto');
const RevokedToken = require('../models/revokedToken.model.js');

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function isTokenRevoked(token) {
  return Boolean(await RevokedToken.exists({ tokenHash: hashToken(token) }));
}

async function revokeToken(token, expiresAt) {
  const tokenHash = hashToken(token);

  try {
    await RevokedToken.updateOne(
      { tokenHash },
      { $setOnInsert: { expiresAt } },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000 || !error.keyPattern?.tokenHash) {
      throw error;
    }
  }
}

module.exports = { hashToken, isTokenRevoked, revokeToken };