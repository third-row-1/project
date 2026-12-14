const { getById } = require('../services/users.service.js');

async function getUserById(req, res, next) {
  try {
    const user = await getById(req.params.userId);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

module.exports = { getUserById };
