const ApiError = require('../utils/ApiError');

/**
 * Role-based authorization middleware factory.
 * @param  {...string} allowedRoles - Roles allowed to access the route
 * @returns {Function} Express middleware
 *
 * Usage: authorize('admin', 'analyst')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Role '${req.user.role}' is not authorized to access this resource`
        )
      );
    }

    next();
  };
};

module.exports = authorize;
