const { matchedData } = require('express-validator');
const User = require('../models/User');
const Listing = require('../models/Listing');
const HttpError = require('../utils/HttpError');

// What one user may see about another. Email and role are left out.
const PUBLIC_FIELDS = 'name bio location skillsOffered skillsWanted';

// GET /api/users/:id  (profile page: the person plus their listings)
async function getUser(req, res) {
  const user = await User.findById(req.params.id).select(PUBLIC_FIELDS);
  if (!user) throw new HttpError(404, 'User not found');

  const listings = await Listing.find({ owner: user._id }).sort({ createdAt: -1 });
  res.json({ user, listings });
}

// PATCH /api/users/me
// Ownership is guaranteed by design: the id comes from the verified token
// (req.user), so there is no way to name somebody else's profile.
async function updateMe(req, res) {
  // Only validated fields are copied, so email, role and passwordHash cannot
  // be changed through this endpoint.
  req.user.set(matchedData(req, { locations: ['body'] }));
  await req.user.save(); // save() re-runs the schema validators
  res.json({ user: req.user });
}

// GET /api/users/matches
//
// Matching idea: a swap works best when it goes both ways.
//   theyTeach = their skillsOffered that appear in MY skillsWanted
//   iTeach    = MY skillsOffered that appear in their skillsWanted
// Both non-empty -> "mutual" match. Only one non-empty -> "partial" match.
// The two lists are returned so the UI can show why each person matched.
async function getMatches(req, res) {
  const me = req.user;
  const iWant = new Set(me.skillsWanted);
  const iOffer = new Set(me.skillsOffered);

  // Step 1 (database): fetch only people who overlap in at least one
  // direction. Each $or branch can use its own multikey index.
  const candidates = await User.find({
    _id: { $ne: me._id },
    $or: [{ skillsOffered: { $in: [...iWant] } }, { skillsWanted: { $in: [...iOffer] } }],
  }).select(PUBLIC_FIELDS);

  // Step 2 (application): work out the overlap and classify each candidate.
  const matches = candidates.map((user) => {
    const theyTeach = user.skillsOffered.filter((skill) => iWant.has(skill));
    const iTeach = user.skillsWanted.filter((skill) => iOffer.has(skill));
    return {
      user,
      matchType: theyTeach.length && iTeach.length ? 'mutual' : 'partial',
      theyTeach,
      iTeach,
    };
  });

  // Step 3: mutual matches first; inside each group, more shared skills first;
  // name as a final tie-break so the order is stable.
  const overlap = (m) => m.theyTeach.length + m.iTeach.length;
  matches.sort(
    (a, b) =>
      Number(b.matchType === 'mutual') - Number(a.matchType === 'mutual') ||
      overlap(b) - overlap(a) ||
      a.user.name.localeCompare(b.user.name)
  );

  res.json({ matches });
}

module.exports = { getUser, updateMe, getMatches };
