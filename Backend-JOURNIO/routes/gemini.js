const express = require('express');
const { getChatbotResponse } = require('../controllers/geminiController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Protect the chat route with authMiddleware
router.post('/chat',  getChatbotResponse);

module.exports = router;
