const axios = require('axios');

const analyzeSleep = async (req, res) => {
  try {
    const { sleepTime, wakeTime } = req.body;

    // ✅ Proper validation response
    if (!sleepTime || !wakeTime) {
      return res.status(400).json({
        success: false,
        message: 'sleepTime and wakeTime are required',
      });
    }

    const prompt = `You are a sleep health expert. Analyze sleep from ${sleepTime} to ${wakeTime}.

Provide analysis in this format:

SLEEP QUALITY: [Poor/Fair/Good/Excellent]

SLEEP ANALYSIS:
[2-3 sentences about their sleep duration, quality, and what it means for their health]

RECOMMENDATIONS:
1. [First specific recommendation]
2. [Second specific recommendation]
3. [Third specific recommendation]

SUPPORTIVE MESSAGE:
[1-2 encouraging sentences about improving sleep]

Keep it concise and actionable.`;

    const aiResponse = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a sleep health expert. Provide clear, structured analysis.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.5,
        max_tokens: 400, // ✅ Increased for detailed formatted output (still under 445)
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const aiText = aiResponse.data.choices[0].message.content;

    // Calculate duration for display
    const duration = calculateDuration(sleepTime, wakeTime);

    // ✅ FINAL RESPONSE SENT TO FRONTEND - matches stress tracker structure
    return res.status(200).json({
      success: true,
      sleepSchedule: {
        sleepTime,
        wakeTime,
        duration,
      },
      analysis: aiText, // Full formatted text like stress tracker
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('AI Sleep Error:', error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: 'Sleep analysis failed',
    });
  }
};

// Helper function to calculate sleep duration
function calculateDuration(sleepTime, wakeTime) {
  try {
    const parseTime = (time) => {
      const [timePart, period] = time.split(' ');
      let [hours, minutes] = timePart.split(':').map(Number);
      
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      
      return hours * 60 + minutes;
    };

    let sleepMinutes = parseTime(sleepTime);
    let wakeMinutes = parseTime(wakeTime);

    // If wake time is earlier than sleep time, add 24 hours
    if (wakeMinutes <= sleepMinutes) {
      wakeMinutes += 24 * 60;
    }

    const totalMinutes = wakeMinutes - sleepMinutes;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours} hours ${minutes} minutes`;
  } catch {
    return 'Unable to calculate';
  }
}

// ✅ FIXED: Proper export with curly braces
module.exports = { analyzeSleep };