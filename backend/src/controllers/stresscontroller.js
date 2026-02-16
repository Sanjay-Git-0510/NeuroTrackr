const llmService = require('../services/LLMservice');

const analyzeStress = async (req, res, next) => {
  try {
    const { message } = req.body;
    
    const systemPrompt = `You are a mental health and stress management expert. Analyze the user's emotional state from their message and provide:
1. Stress Level (Low/Moderate/High/Severe)
2. Brief emotional analysis
3. 3-5 recommended activities to reduce stress
4. Supportive and encouraging message

Format your response clearly with sections.`;
    
    const userMessage = `Here's how I'm feeling: ${message}`;
    
    const aiResponse = await llmService.generateResponse(systemPrompt, userMessage);
    
    res.json({
      success: true,
      input: message,
      analysis: aiResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeStress };