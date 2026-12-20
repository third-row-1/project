const { AppError } = require('./error.middleware');
const Household = require('../models/household.model.js');

const ROLES = Object.freeze({
  ADMIN: 'admin',   // מורשה
  MEMBER: 'member', // מציע
});

function findMembership(user, householdId) {
  return (user.householdList || []).find(
    (h) => String(h.householdId) === String(householdId)
  );
}


function requireHouseholdRole(
  allowedRoles = [],
  getHouseholdId = (req) => req.params.householdId
) {
  return async (req, res, next) => {
    try {
      const householdId = await getHouseholdId(req);
      if (!householdId) throw new AppError('householdId is required', 400);

      const membership = findMembership(req.user, householdId);
      if (!membership) {
        throw new AppError('You are not a member of this household', 403, 'NOT_HOUSEHOLD_MEMBER');
      }

      const isHouseholdMember = await Household.exists({
  _id: householdId,
  users: req.user._id,
});

if (!isHouseholdMember) {
  throw new AppError(
    'You are not a member of this household',
    403,
    'NOT_HOUSEHOLD_MEMBER'
  );
}
      if (allowedRoles.length && !allowedRoles.includes(membership.role)) {
        throw new AppError('Your role does not allow this action', 403, 'INSUFFICIENT_ROLE');
      }

      req.membership = membership;
      req.householdId = String(householdId);
      next();
    } catch (err) {
      next(err);
    }
  };
}

const requireHouseholdMember = requireHouseholdRole();
const requireHouseholdAdmin = requireHouseholdRole([ROLES.ADMIN]);

module.exports = {
  ROLES,
  requireHouseholdRole,
  requireHouseholdMember,
  requireHouseholdAdmin,
};