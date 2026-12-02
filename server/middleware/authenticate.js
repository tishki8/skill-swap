const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { jwtSecret } = require('../config/env');

// Authentication answers "who is making this request?".
// On success it sets req.user; every later middleware and controller trusts
// that value and never trusts a user id sent by the client.
async function authenticate(req, res, next) {
  // Expected header:  Authorization: Bearer <token>
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Authentication token is missing');
  }

  let payload;
  try {
    // verify() checks the signature and the expiry. Pinning the algorithm
    // stops a forged token from choosing a different one.
    payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Authentication token is invalid or expired');
  }

  // WHY look the user up even though the token is valid: a JWT cannot be
  // revoked. Loading the user means a deleted account is locked out
  // immediately, and the role always comes from the database, not from an old
  // token. The cost is one primary-key query per request.
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new HttpError(401, 'This account no longer exists');
  }

  req.user = user;
  next();
}

// Express 5 forwards a rejected promise from async middleware to the error
// handler, so no try/catch wrapper is needed around the throws above.
module.exports = authenticate;
