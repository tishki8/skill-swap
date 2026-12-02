const mongoose = require('mongoose');
const { CATEGORIES, LEVELS, LISTING_TYPES, LIMITS } = require('../config/constants');

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: LIMITS.title },
    skill: { type: String, required: true, trim: true, maxlength: LIMITS.skill },
    category: { type: String, required: true, enum: CATEGORIES },
    level: { type: String, required: true, enum: LEVELS },
    type: { type: String, required: true, enum: LISTING_TYPES },
    description: { type: String, trim: true, default: '', maxlength: LIMITS.description },
  },
  { timestamps: true }
);

// WHY a text index: it powers keyword search ($text) across three fields.
// MongoDB allows only one text index per collection, so all three go in it.
// The weights make a hit in the skill or title rank above one in the description.
listingSchema.index(
  { title: 'text', skill: 'text', description: 'text' },
  { weights: { skill: 10, title: 5, description: 1 } }
);

// WHY compound: serves the search filters "category" and "category + level".
// Because of the index prefix rule it does not help a level-only filter.
listingSchema.index({ category: 1, level: 1 });

// WHY owner: used to load one user's listings on their profile page and to
// delete them all when an admin removes that user.
listingSchema.index({ owner: 1 });

listingSchema.set('toJSON', { versionKey: false });

module.exports = mongoose.model('Listing', listingSchema);
