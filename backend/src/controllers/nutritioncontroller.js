const llmService = require('../services/LLMservice');

const analyzeNutrition = async (req, res, next) => {
  try {
    const { breakfast, lunch, dinner } = req.body;
    
    // Validate input
    if (!breakfast || !lunch || !dinner) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all meals (breakfast, lunch, and dinner)'
      });
    }
    
    // Very condensed prompt to save tokens
    const systemPrompt = `Nutritionist. Analyze meals briefly: calories per meal, total, macros, health rating/10, 3 tips.`;
    
    // Minimal user message
    const userMessage = `B: ${breakfast}\nL: ${lunch}\nD: ${dinner}`;
    
    console.log('[Nutrition] Starting AI analysis...');
    
    // Use default 100 tokens from LLMservice (no third parameter)
    const aiResponse = await llmService.generateResponse(
      systemPrompt, 
      userMessage
    );
    
    console.log('[Nutrition] Analysis complete');
    
    res.json({
      success: true,
      meals: { breakfast, lunch, dinner },
      analysis: aiResponse,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[Nutrition] Analysis error:', error);
    
    // Handle specific error types
    if (error.message.includes('Insufficient OpenRouter credits')) {
      return res.status(402).json({
        success: false,
        error: 'Service temporarily unavailable due to low API credits. Please try again later.',
        code: 'INSUFFICIENT_CREDITS'
      });
    }
    
    if (error.message.includes('API Error')) {
      return res.status(503).json({
        success: false,
        error: 'AI service is temporarily unavailable. Please try again.',
        code: 'SERVICE_UNAVAILABLE'
      });
    }
    
    // Generic error
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
};

module.exports = { analyzeNutrition };