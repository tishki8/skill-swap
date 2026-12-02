const HttpError = require('../utils/HttpError');

// Authorization answers "is this user allowed to do this?".
// authorize('admin') is a factory: it returns a middleware that remembers the
// allowed roles (a closure). It must run AFTER authenticate, which sets
// req.user.
//
// 401 means "I don't know who you are"; 403 means "I know who you are, and you
// are not allowed".
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required');
    }
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, 'You do not have permission to do this');
    }
    next();
  };
}

module.exports = authorize;
