const Message = require('../models/Message');
const ollamaService = require('../services/ollamaService');

// Send a message and get AI response
exports.sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const sessionId = 'default-session';  // Single session for now

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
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
      .sort({ createdAt: -1 })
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

// Get chat history
exports.getChatHistory = async (req, res) => {
  try {
    const sessionId = 'default-session';  // Single session for now

    let messages = await Message.find({ sessionId })
      .sort({ createdAt: 1 })
      .select('role content createdAt');

    // If no messages exist, create welcome message
    if (messages.length === 0) {
      const welcomeMessage = new Message({
        sessionId,
        role: 'ai',
        content: 'Hello! How can I help you today?'
      });
      await welcomeMessage.save();
      messages = [welcomeMessage];
    }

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

// Clear chat history
exports.clearHistory = async (req, res) => {
  try {
    const sessionId = 'default-session';  // Single session for now

    await Message.deleteMany({ sessionId });

    // Create welcome message after clearing
    const welcomeMessage = new Message({
      sessionId,
      role: 'ai',
      content: 'Hello! How can I help you today?'
    });
    await welcomeMessage.save();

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
