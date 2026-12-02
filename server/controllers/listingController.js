const { matchedData } = require('express-validator');
const Listing = require('../models/Listing');
const HttpError = require('../utils/HttpError');

const OWNER_FIELDS = 'name location';

async function findListingOr404(id) {
  const listing = await Listing.findById(id);
  if (!listing) throw new HttpError(404, 'Listing not found');
  return listing;
}

// Ownership check. A role check alone is not enough: every normal user has the
// role "user", so we must also compare the listing's owner with the caller.
// Admins do not pass here; they remove listings through /api/admin instead.
function assertOwner(listing, user) {
  if (!listing.owner.equals(user._id)) {
    throw new HttpError(403, 'You can only change your own listings');
  }
}

// GET /api/listings?q=&category=&level=
async function listListings(req, res) {
  const { q, category, level } = req.query;
  const filter = {};
  // $text uses the text index. It matches whole words (with English stemming,
  // so "cooking" finds "cook"), not arbitrary substrings.
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (level) filter.level = level;

  // With a keyword, best matches first; otherwise newest first.
  const sort = q ? { score: { $meta: 'textScore' } } : { createdAt: -1 };

  const listings = await Listing.find(filter).sort(sort).populate('owner', OWNER_FIELDS);
  res.json({ listings });
}

// GET /api/listings/:id
async function getListing(req, res) {
  const listing = await findListingOr404(req.params.id);
  await listing.populate('owner', OWNER_FIELDS);
  res.json({ listing });
}

// POST /api/listings
async function createListing(req, res) {
  // The owner always comes from the token, never from the request body.
  const listing = await Listing.create({
    ...matchedData(req, { locations: ['body'] }),
    owner: req.user._id,
  });
  await listing.populate('owner', OWNER_FIELDS);
  res.status(201).json({ listing });
}

// PATCH /api/listings/:id
async function updateListing(req, res) {
  const listing = await findListingOr404(req.params.id);
  assertOwner(listing, req.user);

  listing.set(matchedData(req, { locations: ['body'] }));
  await listing.save();
  await listing.populate('owner', OWNER_FIELDS);
  res.json({ listing });
}

// DELETE /api/listings/:id
async function deleteListing(req, res) {
  const listing = await findListingOr404(req.params.id);
  assertOwner(listing, req.user);

  await listing.deleteOne();
  res.status(204).end();
}

module.exports = { listListings, getListing, createListing, updateListing, deleteListing };
