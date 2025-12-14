'use client'

import { useState, useRef, useEffect } from 'react'

type Message = {
  role: 'user' | 'ai'
  content: string
  timestamp?: string
}

const API_URL = 'http://localhost:5000/api'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('')
  const [showClearModal, setShowClearModal] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const isLoading = status === 'AI is thinking...'

  // Load chat history on mount
  useEffect(() => {
    loadChatHistory()
  }, [])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadChatHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/history`)
      const data = await response.json()
      
      if (data.success) {
        setMessages(data.data)
      }
    } catch (error) {
      console.error('Failed to load chat history:', error)
      setStatus('Failed to load chat history')
      setTimeout(() => setStatus(''), 5000)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!input.trim() || isLoading) return

    // Add user message optimistically
    const userMessage = input.trim()
    const tempUserMsg: Message = { role: 'user', content: userMessage }
    setMessages(prev => [...prev, tempUserMsg])
    setInput('')
    setStatus('AI is thinking...')

    try {
      // Call backend API
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage }),
      })

      const data = await response.json()

      if (data.success) {
        // Replace user message with saved one and add AI response
        setMessages(prev => [
          ...prev.slice(0, -1),
          data.data.userMessage,
          data.data.aiMessage
        ])
        setStatus('')
      } else {
        throw new Error(data.error || 'Failed to get response')
      }
    } catch (error) {
      console.error('Chat error:', error)
      setStatus('Error: Failed to get AI response. Make sure backend is running.')
      // Remove the optimistic user message on error
      setMessages(prev => prev.slice(0, -1))
      setInput(userMessage) // Restore input
    }
  }

  const handleClearChat = async () => {
    setShowClearModal(false)

    try {
      setStatus('Clearing chat history...')
      
      const response = await fetch(`${API_URL}/history`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        // Reload from backend to stay in sync with database
        await loadChatHistory()
        setStatus('Chat history cleared successfully')
        setTimeout(() => setStatus(''), 5000)
      } else {
        throw new Error(data.error || 'Failed to clear history')
      }
    } catch (error) {
      console.error('Clear history error:', error)
      setStatus('Error: Failed to clear chat history')
      setTimeout(() => setStatus(''), 5000)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 dark:bg-gray-900">
      {/* Custom Clear Confirmation Modal */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              Clear Chat History
            </h2>
            <p className="mb-6 text-gray-700 dark:text-gray-300">
              Are you sure you want to clear all chat history? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowClearModal(false)}
                className="rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 transition-colors hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleClearChat}
                className="rounded-lg bg-red-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-gray-300 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
        <h1 className="text-center text-2xl font-bold text-gray-800 dark:text-white">
          Mini Chat App
        </h1>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-lg px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-900 dark:bg-gray-700 dark:text-white'
                }`}
              >
                <div className="mb-1 text-xs font-semibold opacity-70">
                  {message.role === 'user' ? 'You' : 'AI'}
                </div>
                <div className="text-sm leading-relaxed">{message.content}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area - Fixed to bottom */}
      <footer className="sticky bottom-0 border-t border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800">
        {/* Status Messages */}
        {status && (
          <div className="mx-auto max-w-3xl px-4 pt-2">
            {status === 'AI is thinking...' ? (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex gap-1">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.3s]"></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]"></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-blue-500"></div>
                </div>
                <span>AI is thinking...</span>
              </div>
            ) : (
              <div className={`rounded-lg px-4 py-2 text-sm text-center ${
                status.includes('Error') || status.includes('Failed')
                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              }`}>
                {status}
              </div>
            )}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message here..."
              disabled={isLoading}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-lg bg-blue-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-400 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              Send
            </button>
            <button
              type="button"
              onClick={() => setShowClearModal(true)}
              disabled={isLoading || messages.length <= 1}
              className="rounded-lg bg-red-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-gray-400 dark:bg-red-600 dark:hover:bg-red-700"
            >
              Clear
            </button>
          </div>
        </form>
      </footer>
    </div>
  )
}
