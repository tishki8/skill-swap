// Allowed enum values, shared by the Mongoose schemas and the request
// validators so the two can never disagree.
// (client/src/constants.js mirrors the listing values for the dropdowns.)
module.exports = {
  ROLES: ['user', 'admin'],
  CATEGORIES: ['technology', 'languages', 'music', 'arts', 'fitness', 'cooking', 'business', 'other'],
  LEVELS: ['beginner', 'intermediate', 'advanced'],
  LISTING_TYPES: ['teach', 'learn'],
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  LIMITS: {
    name: 60,
    bio: 500,
    location: 100,
    skill: 50,
    skillsPerList: 20,
    title: 100,
    description: 2000,
    message: 1000,
    passwordMin: 8,
    // bcrypt only uses the first 72 bytes of a password.
    passwordMaxBytes: 72,
  },
};
