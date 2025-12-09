const { Ollama } = require('ollama');

class OllamaService {
  constructor() {
    this.client = new Ollama({
      host: process.env.OLLAMA_HOST || 'http://localhost:11434'
    });
    this.model = process.env.OLLAMA_MODEL || 'llama2';
  }

  async generateResponse(prompt, conversationHistory = []) {
    try {
      const startTime = Date.now();
      
      // Format conversation history for Ollama
      const messages = conversationHistory.map(msg => ({
        role: msg.role === 'ai' ? 'assistant' : 'user',
        content: msg.content
      }));

      // Add current prompt
      messages.push({
        role: 'user',
        content: prompt
      });

      // Call Ollama
      const response = await this.client.chat({
        model: this.model,
        messages: messages,
        stream: false
      });

      const endTime = Date.now();

      return {
        content: response.message.content,
        metadata: {
          model: this.model,
          responseTime: endTime - startTime,
          tokensUsed: response.eval_count || 0
        }
      };
    } catch (error) {
      console.error('Ollama service error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  async checkHealth() {
    try {
      await this.client.list();
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new OllamaService();
