const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { matchedData } = require('express-validator');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

// Cost factor: each +1 doubles the work needed to hash (and to brute force).
const SALT_ROUNDS = 10;

// The token only identifies the user ("sub" = subject). The role is not put in
// it because authenticate reads the current role from the database.
function signToken(user) {
  return jwt.sign({}, jwtSecret, {
    algorithm: 'HS256',
    subject: String(user._id),
    expiresIn: jwtExpiresIn,
  });
}

// POST /api/auth/register
async function register(req, res) {
  // matchedData returns only the validated fields, so a client cannot smuggle
  // in extras such as role: "admin".
  const { name, email, password } = matchedData(req);

  if (await User.exists({ email })) {
    throw new HttpError(409, 'That email is already registered');
  }

  // bcrypt generates a random salt and stores it inside the hash string.
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });

  res.status(201).json({ user });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = matchedData(req);

  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordOk = user && (await bcrypt.compare(password, user.passwordHash));

  // WHY one message for both failures: saying "no such email" would let an
  // attacker discover which emails have accounts.
  if (!passwordOk) {
    throw new HttpError(401, 'Invalid email or password');
  }

  res.json({ token: signToken(user), user });
}

// GET /api/auth/me
// Lets the client restore the logged-in user after a page reload.
function me(req, res) {
  res.json({ user: req.user });
}

// There is no logout endpoint: JWTs are stateless, so logging out means the
// client deletes its copy of the token.
module.exports = { register, login, me };
