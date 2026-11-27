const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');

// 401 if there is no valid "Authorization: Bearer <token>" header
function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Missing token. Please log in.'));
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, type: payload.type };
    next();
  } catch (err) {
    next(new HttpError(401, err.name === 'TokenExpiredError' ? 'Token expired. Please log in again.' : 'Invalid token.'));
  }
}

// 403 for logged-in users who are not admins. Use after authenticate.
function requireAdmin(req, res, next) {
  if (req.user.type !== 'admin') {
    return next(new HttpError(403, 'Only admins can perform this action.'));
  }
  next();
}

module.exports = { authenticate, requireAdmin };
