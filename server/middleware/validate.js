const { body, param, validationResult } = require('express-validator');
const HttpError = require('../utils/HttpError');

// Runs after a route's express-validator rules and stops the request with 400
// if any of them failed, so controllers only ever see valid input.
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({ message: errors[0].message, errors });
}

// WHY require a real string: JSON bodies and query strings can contain objects
// or arrays. Rejecting them blocks NoSQL injection such as
// { "email": { "$ne": null } }.
const isString = (value) => typeof value === 'string';

// Builds the common "trimmed string with a length limit" rule for a body field.
function textField(field, { max, required = false, optional = false }) {
  let chain = body(field);
  if (optional) chain = chain.optional();
  chain = chain.custom(isString).withMessage(`${field} must be a string`).bail().trim();
  if (required) chain = chain.notEmpty().withMessage(`${field} is required`).bail();
  return chain.isLength({ max }).withMessage(`${field} must be at most ${max} characters`);
}

// A malformed id would otherwise cause a database cast error; answer 400 early.
const idParam = [param('id').isMongoId().withMessage('Invalid id'), validate];

module.exports = { validate, isString, textField, idParam };
