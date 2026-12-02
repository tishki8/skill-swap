const router = require('express').Router();
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { validate, isString, textField } = require('../middleware/validate');
const { LIMITS } = require('../config/constants');

const emailRule = body('email')
  .custom(isString).withMessage('email must be a string').bail()
  .trim()
  .isEmail().withMessage('A valid email is required').bail()
  .toLowerCase();

const registerRules = [
  textField('name', { max: LIMITS.name, required: true }),
  emailRule,
  body('password')
    .custom(isString).withMessage('password must be a string').bail()
    .isLength({ min: LIMITS.passwordMin })
    .withMessage(`password must be at least ${LIMITS.passwordMin} characters`)
    .custom((value) => Buffer.byteLength(value) <= LIMITS.passwordMaxBytes)
    .withMessage('password is too long'),
];

// Login does not repeat the password length rules; it only needs a value to
// compare against the hash.
const loginRules = [
  body('email')
    .custom(isString).withMessage('email must be a string').bail()
    .trim().notEmpty().withMessage('email is required')
    .toLowerCase(),
  body('password')
    .custom(isString).withMessage('password must be a string').bail()
    .notEmpty().withMessage('password is required'),
];

// register and login are the only endpoints that do not require a token.
router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', authenticate, me);

module.exports = router;
