const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: false,  // Optional for now, required when sessions are implemented
    index: true,
    default: 'default-session'  // Default session for single-session mode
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
