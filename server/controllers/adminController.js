// Every handler here is reachable only by admins: routes/adminRoutes.js applies
// authenticate and authorize('admin') to the whole router.
const User = require('../models/User');
const Listing = require('../models/Listing');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const HttpError = require('../utils/HttpError');

// GET /api/admin/users
async function listUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users });
}

// DELETE /api/admin/users/:id
async function deleteUser(req, res) {
  const { id } = req.params;

  // Prevents an admin from locking themselves out by accident.
  if (req.user._id.equals(id)) {
    throw new HttpError(400, 'You cannot delete your own account');
  }
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, 'User not found');

  // MongoDB has no cascading deletes, so we remove everything that points at
  // this user. The user goes last: if an earlier step fails, the admin can
  // simply retry.
  const conversationIds = await Conversation.find({ participants: user._id }).distinct('_id');
  await Message.deleteMany({ conversation: { $in: conversationIds } });
  await Conversation.deleteMany({ _id: { $in: conversationIds } });
  await Listing.deleteMany({ owner: user._id });
  await user.deleteOne();

  res.status(204).end();
}

// DELETE /api/admin/listings/:id  (any listing, no ownership check)
async function deleteListing(req, res) {
  const listing = await Listing.findByIdAndDelete(req.params.id);
  if (!listing) throw new HttpError(404, 'Listing not found');
  res.status(204).end();
}

module.exports = { listUsers, deleteUser, deleteListing };
