const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// Message routes
router.post('/chat', chatController.sendMessage);
router.get('/history', chatController.getChatHistory);
router.delete('/history', chatController.clearHistory);

module.exports = router;
