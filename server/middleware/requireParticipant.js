const Conversation = require('../models/Conversation');
const HttpError = require('../utils/HttpError');

// Ownership check for messaging: only the two participants may read or write a
// conversation. Roles do not matter here; even an admin is refused, because
// private messages are not part of moderation.
//
// Keeping this in one middleware means every message route is protected the
// same way. It runs after authenticate and the id validator.
async function requireParticipant(req, res, next) {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    throw new HttpError(404, 'Conversation not found');
  }

  // ObjectIds are objects, so compare with .equals() rather than ===.
  const isParticipant = conversation.participants.some((id) => id.equals(req.user._id));
  if (!isParticipant) {
    throw new HttpError(403, 'You are not part of this conversation');
  }

  // Hand the loaded document to the controller so it is not fetched twice.
  req.conversation = conversation;
  next();
}

module.exports = requireParticipant;
