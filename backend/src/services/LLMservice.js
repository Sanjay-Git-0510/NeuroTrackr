const axios = require('axios');
const OPENROUTER_CONFIG = require('../config/openrouter');

class LLMService {
  async generateResponse(systemPrompt, userMessage, maxTokens = 100) { // Changed from 200 to 100
    let attemptTokens = maxTokens;
    let attempts = 0;
    const maxAttempts = 5;

    while (attempts < maxAttempts) {
      try {
        console.log(`[LLM] Attempt ${attempts + 1}: Requesting ${attemptTokens} tokens`);

        const response = await axios.post(
          OPENROUTER_CONFIG.apiUrl,
          {
            model: OPENROUTER_CONFIG.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMessage }
            ],
            temperature: 0.7,
            max_tokens: attemptTokens
          },
          { headers: OPENROUTER_CONFIG.headers }
        );

        console.log(`[LLM] Success! Response received`);
        return response.data.choices[0].message.content;

      } catch (error) {
        const errorData = error.response?.data;
        const errorMessage = errorData?.error?.message || error.message;

        console.error(`[LLM] Attempt ${attempts + 1} error:`, errorMessage);

        // Handle insufficient credits (402 error)
        if (errorData?.error?.code === 402 || errorMessage.includes('can only afford')) {
          const affordMatch = errorMessage.match(/can only afford (\d+)/);
          const canAfford = affordMatch ? parseInt(affordMatch[1]) : null;

          console.log(`[LLM] Insufficient credits. Can afford: ${canAfford} tokens`);

          if (canAfford && canAfford >= 50) { // Changed from 100 to 50
            // Use 90% of what we can afford
            attemptTokens = Math.floor(canAfford * 0.9);
            attempts++;
            console.log(`[LLM] Retrying with ${attemptTokens} tokens`);
            await new Promise(resolve => setTimeout(resolve, 500));
            continue;
          } else {
            throw new Error('Insufficient OpenRouter credits. Please add credits at https://openrouter.ai/settings/credits');
          }
        }

        // If not a credit error and we've tried twice, give up
        if (attempts >= 2) {
          console.error('LLM Service Error:', errorData || error.message);
          throw new Error('Failed to generate AI response');
        }

        attempts++;
      }
    }

    throw new Error('Failed to generate AI response after multiple attempts');
  }
}

module.exports = new LLMService();