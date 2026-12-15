const { createHousehold } = require('../services/households.service.js');

async function postHousehold(req, res, next) {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const name = req.body?.name;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Household name is required.' });
    }

    const household = await createHousehold({
      name: name.trim(),
      userId,
    });

    return res.status(201).json(household);
  } catch (error) {
    next(error);
  }
}

module.exports = { postHousehold };