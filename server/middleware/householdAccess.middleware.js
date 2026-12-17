const { AppError } = require('./error.middleware');

const ROLES = Object.freeze({
  ADMIN: 'admin',   // מורשה
  MEMBER: 'member', // מציע
});

function findMembership(user, householdId) {
  return (user.householdList || []).find(
    (h) => String(h.householdId) === String(householdId)
  );
}

/**
 * בודק שהמשתמש חבר במשק הבית, ושהתפקיד שלו מותר לפעולה.
 * allowedRoles ריק = כל חבר במשק הבית.
 * getHouseholdId: ברירת מחדל req.params.householdId.
 * אפשר להעביר פונקציה (גם async) שמוצאת את משק הבית ממשאב אחר.
 */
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