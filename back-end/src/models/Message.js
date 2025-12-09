const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true,
    ref: 'Session'
  },
  role: {
    type: String,
    enum: ['user', 'ai'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    model: String,
    tokensUsed: Number,
    responseTime: Number
  }
});

// Index for efficient querying by session and timestamp
MessageSchema.index({ sessionId: 1, timestamp: 1 });

module.exports = mongoose.model('Message', MessageSchema);
