const router = require('express').Router();
const { body } = require('express-validator');
const { getUser, updateMe, getMatches } = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const { validate, isString, textField, idParam } = require('../middleware/validate');
const { LIMITS } = require('../config/constants');

const skillListRule = (field) =>
  body(field)
    .optional()
    .custom((list) =>
      Array.isArray(list) &&
      list.length <= LIMITS.skillsPerList &&
      list.every((s) => isString(s) && s.trim().length <= LIMITS.skill))
    .withMessage(
      `${field} must be a list of up to ${LIMITS.skillsPerList} skills, ` +
      `each at most ${LIMITS.skill} characters`);

// All fields are optional because PATCH is a partial update.
const profileRules = [
  textField('name', { max: LIMITS.name, required: true, optional: true }),
  textField('bio', { max: LIMITS.bio, optional: true }),
  textField('location', { max: LIMITS.location, optional: true }),
  skillListRule('skillsOffered'),
  skillListRule('skillsWanted'),
];

router.use(authenticate); // every user endpoint needs a logged-in user

// WHY the order: /matches must come before /:id, otherwise Express would treat
// the word "matches" as a user id.
router.get('/matches', getMatches);
router.patch('/me', profileRules, validate, updateMe);
router.get('/:id', idParam, getUser);

module.exports = router;
