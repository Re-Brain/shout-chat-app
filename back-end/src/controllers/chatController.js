const Message = require('../models/Message');
const Session = require('../models/Session');
const ollamaService = require('../services/ollamaService');
const { v4: uuidv4 } = require('uuid');

// Create or get a session
exports.createSession = async (req, res) => {
  try {
    const sessionId = uuidv4();
    const session = new Session({
      sessionId,
      title: req.body.title || 'New Chat'
    });
    
    await session.save();
    
    res.status(201).json({
      success: true,
      data: session
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get all sessions
exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ isActive: true })
      .sort({ updatedAt: -1 });
    
    res.status(200).json({
      success: true,
      data: sessions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Send a message and get AI response
exports.sendMessage = async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        success: false,
        error: 'SessionId and message are required'
      });
    }

    // Check if session exists
    let session = await Session.findOne({ sessionId });
    if (!session) {
      // Create new session if it doesn't exist
      session = new Session({ sessionId });
      await session.save();
    }

    // Save user message
    const userMessage = new Message({
      sessionId,
      role: 'user',
      content: message
    });
    await userMessage.save();

    // Get conversation history (last 10 messages for context)
    const history = await Message.find({ sessionId })
      .sort({ timestamp: -1 })
      .limit(10)
      .select('role content');

    // Reverse to get chronological order
    const conversationHistory = history.reverse();

    // Generate AI response using Ollama
    const aiResponse = await ollamaService.generateResponse(
      message,
      conversationHistory
    );

    // Save AI response
    const aiMessage = new Message({
      sessionId,
      role: 'ai',
      content: aiResponse.content,
      metadata: aiResponse.metadata
    });
    await aiMessage.save();

    // Update session's updatedAt
    session.updatedAt = Date.now();
    await session.save();

    res.status(200).json({
      success: true,
      data: {
        userMessage,
        aiMessage
      }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get chat history for a session
exports.getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const messages = await Message.find({ sessionId })
      .sort({ timestamp: 1 })
      .select('role content timestamp');

    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Delete a session
exports.deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Soft delete - mark as inactive
    await Session.findOneAndUpdate(
      { sessionId },
      { isActive: false }
    );

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Clear chat history for a session
exports.clearHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    await Message.deleteMany({ sessionId });

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
