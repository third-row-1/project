const Users = require('../models/user.model.js');

function getById(userId) {
    return Users.findById(userId);
}

module.exports = { getById }
