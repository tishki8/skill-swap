const mongoose = require('mongoose');
const { LIMITS } = require('../config/constants');

// Messages live in their own collection instead of an array inside the
// conversation: a thread can grow forever, but one MongoDB document is capped
// at 16 MB.
const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: LIMITS.message },
  },
  { timestamps: true }
);

// WHY compound in this order: a thread is "messages of conversation X, oldest
// first". The index finds X and returns its messages already sorted by time,
// which matters because the client polls this query every few seconds.
messageSchema.index({ conversation: 1, createdAt: 1 });

messageSchema.set('toJSON', { versionKey: false });

module.exports = mongoose.model('Message', messageSchema);
