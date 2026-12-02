const router = require('express').Router();
const { body, query } = require('express-validator');
const controller = require('../controllers/listingController');
const authenticate = require('../middleware/authenticate');
const { validate, isString, textField, idParam } = require('../middleware/validate');
const { CATEGORIES, LEVELS, LISTING_TYPES, LIMITS } = require('../config/constants');

// An empty value (?category=) means "no filter". Repeated parameters arrive as
// arrays and are rejected.
const queryRule = (field) =>
  query(field)
    .optional({ values: 'falsy' })
    .custom(isString).withMessage(`${field} must be a single value`).bail();

const searchRules = [
  queryRule('q').isLength({ max: 100 }).withMessage('q is too long'),
  queryRule('category').isIn(CATEGORIES).withMessage('Unknown category'),
  queryRule('level').isIn(LEVELS).withMessage('Unknown level'),
];

const enumRule = (field, allowed, optional) => {
  const chain = optional ? body(field).optional() : body(field);
  return chain
    .custom((value) => allowed.includes(value))
    .withMessage(`${field} must be one of: ${allowed.join(', ')}`);
};

// Create requires the main fields; update (PATCH) accepts any subset. One
// function builds both so the rules cannot drift apart.
const listingRules = (optional) => [
  textField('title', { max: LIMITS.title, required: true, optional }),
  textField('skill', { max: LIMITS.skill, required: true, optional }),
  enumRule('category', CATEGORIES, optional),
  enumRule('level', LEVELS, optional),
  enumRule('type', LISTING_TYPES, optional),
  textField('description', { max: LIMITS.description, optional: true }),
];

router.use(authenticate); // every listing endpoint needs a logged-in user

router.get('/', searchRules, validate, controller.listListings);
router.get('/:id', idParam, controller.getListing);
router.post('/', listingRules(false), validate, controller.createListing);
router.patch('/:id', idParam, listingRules(true), validate, controller.updateListing);
router.delete('/:id', idParam, controller.deleteListing);

module.exports = router;
