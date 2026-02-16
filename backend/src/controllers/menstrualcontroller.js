const llmService = require('../services/LLMservice');

const analyzeMenstrualCycle = async (req, res, next) => {
  try {
    const { startDate, endDate, symptoms } = req.body;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const cycleLength = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    const systemPrompt = `You are a women's health expert specializing in menstrual health. Analyze the menstrual cycle information and provide:
1. Cycle assessment (is the length normal?)
2. Analysis of reported symptoms
3. Current cycle phase and what to expect
4. 7-10 helpful recommendations for managing symptoms and maintaining comfort during the cycle
5. Lifestyle tips for hormonal balance and overall wellness

Be empathetic, supportive, and provide evidence-based advice.`;
    
    const userMessage = `Menstrual cycle information:
Start Date: ${startDate}
End Date: ${endDate}
Cycle Length: ${cycleLength} days
${symptoms ? `Symptoms/Notes: ${symptoms}` : 'No additional symptoms reported'}

Please provide analysis and helpful recommendations.`;
    
    const aiResponse = await llmService.generateResponse(systemPrompt, userMessage);
    
    res.json({
      success: true,
      cycleInfo: {
        startDate,
        endDate,
        cycleLength: `${cycleLength} days`,
        symptoms: symptoms || 'None reported'
      },
      recommendations: aiResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeMenstrualCycle };
