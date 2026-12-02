const mongoose = require('mongoose');
const { ROLES, EMAIL_REGEX, LIMITS } = require('../config/constants');

// WHY normalise skills: matching compares skill strings exactly. Storing them
// trimmed, lowercased and de-duplicated means "React", " react " and "REACT"
// are all the same skill.
function normalizeSkills(skills) {
  if (!Array.isArray(skills)) return skills;
  const cleaned = skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  return [...new Set(cleaned)];
}

const skillList = {
  type: [{ type: String, maxlength: LIMITS.skill }],
  default: [],
  set: normalizeSkills,
  validate: {
    validator: (list) => list.length <= LIMITS.skillsPerList,
    message: `A skill list can hold at most ${LIMITS.skillsPerList} skills`,
  },
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: LIMITS.name },
    email: {
      type: String,
      required: true,
      // `unique` creates a unique index. The database itself rejects duplicate
      // emails, even if two registrations arrive at the same moment.
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Email format is invalid'],
    },
    // select: false keeps the hash out of every query unless a query asks for
    // it explicitly (only login does).
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'user' },
    bio: { type: String, trim: true, default: '', maxlength: LIMITS.bio },
    location: { type: String, trim: true, default: '', maxlength: LIMITS.location },
    skillsOffered: skillList,
    skillsWanted: skillList,
  },
  { timestamps: true }
);

// WHY these indexes: the matching query asks "who offers any of these skills"
// and "who wants any of these skills". Indexes on array fields are multikey
// indexes (one entry per array element), so MongoDB can answer both without
// scanning every user.
userSchema.index({ skillsOffered: 1 });
userSchema.index({ skillsWanted: 1 });

// Safety net: even if a hash was explicitly selected, never send it in JSON.
userSchema.set('toJSON', {
  versionKey: false,
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
