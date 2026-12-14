const Household = require('../models/household.model.js');

function createHousehold({ name, userId }) {
  return Household.create({
    name,
    members: [{ userId, role: 'adult' }],
  });
}

module.exports = { createHousehold };