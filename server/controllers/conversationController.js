const { matchedData } = require('express-validator');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

// GET /api/conversations
// The filter on req.user._id is the access control: you can only list
// conversations that contain you.
async function listConversations(req, res) {
  const conversations = await Conversation.find({ participants: req.user._id })
    .sort({ lastMessageAt: -1 })
    .populate('participants', 'name');
  res.json({ conversations });
}

// POST /api/conversations  { recipientId }
// "Get or create": clicking Message twice reopens the same thread.
async function startConversation(req, res) {
  const { recipientId } = matchedData(req);

  if (req.user._id.equals(recipientId)) {
    throw new HttpError(400, 'You cannot start a conversation with yourself');
  }
  if (!(await User.exists({ _id: recipientId }))) {
    throw new HttpError(404, 'User not found');
  }

  // $all matches the pair in either order.
  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, recipientId] },
  });
  const isNew = !conversation;
  if (isNew) {
    // The caller is always one participant, so nobody can create a
    // conversation between two other people.
    conversation = await Conversation.create({ participants: [req.user._id, recipientId] });
  }

  await conversation.populate('participants', 'name');
  res.status(isNew ? 201 : 200).json({ conversation });
}

// GET /api/conversations/:id/messages   (the client polls this)
// requireParticipant has already checked access and set req.conversation.
async function listMessages(req, res) {
  const messages = await Message.find({ conversation: req.conversation._id })
    .sort({ createdAt: 1 })
    .populate('sender', 'name');
  res.json({ messages });
}

// POST /api/conversations/:id/messages  { text }
async function sendMessage(req, res) {
  const { text } = matchedData(req, { locations: ['body'] });

  const message = await Message.create({
    conversation: req.conversation._id,
    sender: req.user._id, // from the token, so messages cannot be spoofed
    text,
  });

  // Move this conversation to the top of both people's lists.
  req.conversation.lastMessageAt = message.createdAt;
  await req.conversation.save();

  await message.populate('sender', 'name');
  res.status(201).json({ message });
}

module.exports = { listConversations, startConversation, listMessages, sendMessage };
