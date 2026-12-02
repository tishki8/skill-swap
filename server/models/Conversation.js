const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      // A conversation is strictly one-to-one: two people, and not the same
      // person twice.
      validate: {
        validator: (ids) => ids.length === 2 && String(ids[0]) !== String(ids[1]),
        message: 'A conversation needs exactly 2 different participants',
      },
    },
    // Stored on the conversation so the list can be sorted by recent activity
    // without looking through the messages collection.
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// WHY: "show my conversations" filters on participants. This multikey index
// lets MongoDB jump straight to the ones containing my id.
conversationSchema.index({ participants: 1 });

conversationSchema.set('toJSON', { versionKey: false });

module.exports = mongoose.model('Conversation', conversationSchema);
