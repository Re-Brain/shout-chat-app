# Shout Backend

Backend server for the Shout chat application using Node.js, Express, MongoDB, and Ollama.

## Features

- **Multi-session support** - Create and manage multiple chat sessions
- **Local LLM** - Uses Ollama for AI responses (runs locally, no internet required)
- **MongoDB** - Stores chat history and sessions
- **RESTful API** - Clean API design

## Schema Design

### Session Schema
```javascript
{
  sessionId: String (unique),
  title: String,
  createdAt: Date,
  updatedAt: Date,
  isActive: Boolean
}
```

### Message Schema
```javascript
{
  sessionId: String (references Session),
  role: 'user' | 'ai',
  content: String,
  timestamp: Date,
  metadata: {
    model: String,
    tokensUsed: Number,
    responseTime: Number
  }
}
```

## Prerequisites

1. **Node.js** (v18 or higher)
2. **MongoDB** - Install and run locally or use MongoDB Atlas
3. **Ollama** - Install from https://ollama.ai and pull a model:
   ```bash
   ollama pull llama2
   ```

## Setup

1. **Install dependencies:**
   ```bash
   cd back-end
   npm install
   ```

2. **Configure environment variables:**
   Edit `.env` file:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/shout-chat
   OLLAMA_HOST=http://localhost:11434
   OLLAMA_MODEL=llama2
   ```

3. **Start MongoDB:**
   ```bash
   mongod
   ```

4. **Start Ollama:**
   ```bash
   ollama serve
   ```

5. **Run the server:**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Sessions
- `POST /api/sessions` - Create a new chat session
- `GET /api/sessions` - Get all active sessions
- `DELETE /api/sessions/:sessionId` - Delete a session

### Messages
- `POST /api/chat` - Send a message and get AI response
  ```json
  {
    "sessionId": "uuid-here",
    "message": "Hello!"
  }
  ```
- `GET /api/history/:sessionId` - Get chat history for a session
- `DELETE /api/history/:sessionId` - Clear chat history for a session

### Health
- `GET /health` - Check server status

## Testing

Test the API using curl or Postman:

```bash
# Health check
curl http://localhost:5000/health

# Create a session
curl -X POST http://localhost:5000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"title": "My First Chat"}'

# Send a message
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "your-session-id", "message": "Hello!"}'
```

## Project Structure

```
back-end/
├── src/
│   ├── server.js              # Main entry point
│   ├── routes/
│   │   └── chat.js            # API routes
│   ├── controllers/
│   │   └── chatController.js  # Business logic
│   ├── models/
│   │   ├── Session.js         # Session schema
│   │   └── Message.js         # Message schema
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   └── services/
│       └── ollamaService.js   # Ollama integration
├── .env                       # Environment variables
├── .gitignore
└── package.json
```
