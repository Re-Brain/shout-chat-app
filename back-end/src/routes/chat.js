const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// Session routes
router.post('/sessions', chatController.createSession);
router.get('/sessions', chatController.getSessions);
router.delete('/sessions/:sessionId', chatController.deleteSession);

// Message routes
router.post('/chat', chatController.sendMessage);
router.get('/history/:sessionId', chatController.getChatHistory);
router.delete('/history/:sessionId', chatController.clearHistory);

module.exports = router;
