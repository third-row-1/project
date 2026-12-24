const { saveCheckoutHistory } = require("../services/checkout.service.js");

async function checkoutHistory(req, res, next) {
    try {
        const listId = req.params.listId
        const householdId = req.params.householdId
        const result = await saveCheckoutHistory({ listId, householdId });
        return res.status(200).json(result);
    } catch (error) {
        return next(error);
    }
}

module.exports = { checkoutHistory }