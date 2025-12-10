# Mini Chat App - AI-Powered Chat Application

A real-time chat application powered by local AI (Ollama) with persistent message storage.

## 📋 Features

- ✅ Real-time chat interface with AI responses
- ✅ Persistent conversation history in MongoDB
- ✅ Auto-scroll to newest messages
- ✅ Clear chat functionality with custom modal confirmation
- ✅ Loading indicator during AI processing
- ✅ Status messages for user feedback (errors and success)
- ✅ Responsive UI with dark mode support
- ✅ Welcome message automatically stored in database when empty
- ✅ Session-ready database schema for future multi-session support
- ✅ Optimized state management (merged loading and status states)

## 🛠 Tech Stack

- **Frontend**: Next.js 14.2.0 with App Router
- **Styling**: Tailwind CSS 3.4.0
- **Language**: TypeScript
- **Backend**: Node.js 20.9.0 + Express 4.18.2
- **Database**: MongoDB with Mongoose ODM
- **AI Integration**: Ollama (local LLM - qwen:0.5b model)
- **Version Control**: Git

## 📦 Prerequisites

Before running this project, ensure you have:

- Node.js 20.9.0 or higher
- MongoDB (running locally or MongoDB Compass)
- Ollama installed
- Git

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd shout
```

### 2. Backend Setup

```bash
cd back-end

# Install dependencies
npm install

# Create .env file with the following content:
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mini-chat-app
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen:0.5b
```

### 3. Frontend Setup

```bash
cd ../front-end

# Install dependencies
npm install
```

### 4. Ollama Setup

```bash
# Pull the AI model (352MB - optimized for systems with limited RAM)
ollama pull qwen:0.5b
```

Note: Ollama runs as a background service on Windows and starts automatically.

### 5. MongoDB Setup

Start MongoDB using one of these methods:

**Option A: Using MongoDB Compass**
- Open MongoDB Compass
- Connect to `mongodb://localhost:27017`
- Database `mini-chat-app` and collection `messages` will be created automatically

**Option B: Using Command Line**
```bash
mongod
```

## 🎮 Running the Application

### Start Backend (Terminal 1)

```bash
cd back-end
npm run dev
```

Backend will run on: `http://localhost:5000`

You should see:
```
MongoDB Connected
Server running on http://localhost:5000
```

### Start Frontend (Terminal 2)

```bash
cd front-end
npm run dev
```

Frontend will run on: `http://localhost:3000`

### Access the Application

Open your browser and navigate to: `http://localhost:3000`

## 📁 Project Structure

```
shout/
├── front-end/                 # Next.js frontend
│   ├── app/
│   │   ├── page.tsx          # Main chat component
│   │   ├── layout.tsx        # Root layout
│   │   └── globals.css       # Global styles
│   ├── public/               # Static assets
│   ├── package.json
│   └── tailwind.config.ts
│
├── back-end/                  # Express backend
│   ├── src/
│   │   ├── controllers/
│   │   │   └── chatController.js    # Chat business logic
│   │   ├── models/
│   │   │   └── Message.js           # MongoDB schema
│   │   ├── routes/
│   │   │   └── chat.js              # API routes
│   │   ├── services/
│   │   │   └── ollamaService.js     # Ollama integration
│   │   ├── config/
│   │   │   └── db.js                # Database connection
│   │   └── server.js                # Express app entry
│   ├── .env                   # Environment variables
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🔌 API Endpoints

### POST `/api/chat`
Send a message and get AI response

**Request Body:**
```json
{
  "message": "Hello, how are you?"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userMessage": { ... },
    "aiMessage": { ... }
  }
}
```

### GET `/api/history`
Retrieve chat history

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "role": "ai",
      "content": "Hello! How can I help you today?",
      "createdAt": "2025-12-09T..."
    }
  ]
}
```

### DELETE `/api/history`
Clear all chat history and reset to welcome message

**Response:**
```json
{
  "success": true,
  "message": "Chat history cleared successfully"
}
```

### GET `/api/health`
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-09T..."
}
```

## 💾 Database Schema

### Message Collection

```javascript
{
  sessionId: {
    type: String,
    default: 'default-session',  // Ready for multi-session support
    index: true
  },
  role: {
    type: String,
    enum: ['user', 'ai'],
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 500
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  metadata: {
    model: String,
    tokensUsed: Number,
    responseTime: Number
  }
}
```

**Indexes:**
- `sessionId` + `createdAt` for efficient history retrieval
- Ready to support multiple chat sessions in the future

## ✨ Features Implemented

### Core Requirements ✅
- [x] Single-page chat UI with input box and send button
- [x] Display conversation history as chat bubbles
- [x] Distinguish between user (right, blue) and AI (left, gray) messages
- [x] Frontend sends messages to Express backend
- [x] Backend calls Ollama via HTTP API
- [x] Backend returns AI response to frontend
- [x] Frontend displays AI response
- [x] Store all messages in MongoDB (role, content, createdAt)
- [x] Reload page shows previous messages
- [x] Loading indicator during AI processing
- [x] Basic error handling

### Bonus Features ✅
- [x] Auto-scroll to newest message
- [x] Clear chat button with custom modal confirmation dialog
- [x] Schema design supporting multiple sessions (sessionId field)
- [x] Welcome message automatically created in database on empty chat
- [x] 500 character input validation
- [x] Enhanced error handling for RAM/model issues

### Additional Features ✨
- [x] Custom modal popup for confirmation (replaces browser default)
- [x] Status messages with color coding (red for errors, green for success)
- [x] Merged state management (status handles both loading and messages)
- [x] 5-second display duration for all status messages
- [x] Dark mode support
- [x] Responsive design
- [x] Disabled states for buttons
- [x] Status messages for user feedback
- [x] TypeScript for type safety
- [x] Git version control with proper .gitignore

## 🎨 UI/UX Features

1. **Chat Layout**
   - User messages: Right-aligned, blue background
   - AI messages: Left-aligned, gray background
   - Auto-scroll to latest message

2. **Input Area**
   - Sticky bottom position
   - Send button (disabled when empty or loading)
   - Clear button (disabled when loading or only welcome message)
   - Loading indicator: "AI is thinking..." with animated dots
   - Status messages displayed above input (errors in red, success in green)

3. **Interactions**
   - Custom modal confirmation dialog for clearing chat (centered on screen)
   - Visual feedback during loading
   - Error messages displayed prominently for 5 seconds
   - Success messages displayed for 5 seconds
   - Input disabled during AI processing
   - Optimistic UI updates (message appears immediately, then confirmed from backend)

## 🛡 Error Handling

- **Ollama not running**: Clear error message
- **Model not found**: Instructions to pull model
- **Insufficient RAM**: Suggestion to use smaller model
- **MongoDB connection issues**: Logged and reported
- **Network errors**: User-friendly messages
- **Empty input**: Send button disabled

## 🔄 Message Flow

1. User types message and clicks Send
2. Frontend displays user message immediately (optimistic UI)
3. Frontend sends POST request to `/api/chat`
4. Backend saves user message to MongoDB
5. Backend retrieves last 10 messages for context
6. Backend calls Ollama with conversation history
7. Ollama generates AI response
8. Backend saves AI response to MongoDB with metadata
9. Backend returns AI response to frontend
10. Frontend displays AI response
11. Auto-scroll to show newest message

## 🚨 Troubleshooting

### Ollama Model Issues
If you see "model not found" error:
```bash
ollama pull qwen:0.5b
```

### RAM Issues
The qwen:0.5b model (352MB) is optimized for systems with limited RAM. If you still encounter issues:
```bash
# Try an even smaller model
ollama pull tinyllama
```
Then update `OLLAMA_MODEL=tinyllama` in `.env`

### MongoDB Connection
Ensure MongoDB is running:
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB service (Windows)
net start MongoDB
```

### Port Already in Use
If port 3000 or 5000 is in use:
- Frontend: Next.js will prompt to use alternative port
- Backend: Change `PORT` in `.env`

## 📝 Development Notes

### Why qwen:0.5b?
- Small model size (352MB) for systems with limited RAM
- Fast response times
- Suitable for basic chat interactions
- Can be swapped for larger models (llama2, phi, etc.) if more RAM is available

### Database Design
- Schema includes `sessionId` field for future multi-session support
- Indexed on `sessionId` and `timestamp` for performance
- Metadata tracks model performance (tokens, response time)

### Architecture Decisions
- Monorepo structure for easier development
- Separate frontend/backend for scalability
- REST API for simplicity
- MongoDB for flexible schema evolution
- Local LLM for privacy and no API costs

## 👨‍💻 Author

Built as a technical assessment demonstrating:
- Full-stack development skills
- API integration (REST + Ollama)
- Database design and implementation
- UI/UX principles
- Error handling and edge cases
- Code organization and documentation

## 📄 License

This project is for educational and assessment purposes.
