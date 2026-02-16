const validateStressInput = (req, res, next) => {
  const { message } = req.body;
  
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required and must be a non-empty string' });
  }
  
  if (message.length > 1000) {
    return res.status(400).json({ error: 'Message too long (max 1000 characters)' });
  }
  
  next();
};

const validateSleepInput = (req, res, next) => {
  const { sleepTime, wakeTime } = req.body;
  
  if (!sleepTime || !wakeTime) {
    return res.status(400).json({ error: 'Sleep time and wake time are required' });
  }
  
  // Updated regex to accept 12-hour format with AM/PM
  // Accepts formats like: 11:00 PM, 11:00PM, 5:00 AM, 5:00AM
  const timeRegex = /^(0?[1-9]|1[0-2]):([0-5]\d)\s?(AM|PM|am|pm)$/;
  
  if (!timeRegex.test(sleepTime) || !timeRegex.test(wakeTime)) {
    return res.status(400).json({ 
      error: 'Invalid time format. Use HH:MM AM/PM (12-hour format). Examples: 11:00 PM, 5:00 AM' 
    });
  }
  
  next();
};

const validateNutritionInput = (req, res, next) => {
  const { breakfast, lunch, dinner } = req.body;
  
  if (!breakfast || !lunch || !dinner) {
    return res.status(400).json({ error: 'Breakfast, lunch, and dinner are required' });
  }
  
  if (typeof breakfast !== 'string' || typeof lunch !== 'string' || typeof dinner !== 'string') {
    return res.status(400).json({ error: 'All meals must be strings' });
  }
  
  next();
};

const validateMenstrualInput = (req, res, next) => {
  const { startDate, endDate, symptoms } = req.body;
  
  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'Start date and end date are required' });
  }
  
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
    return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
  }
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return res.status(400).json({ error: 'Invalid dates provided' });
  }
  
  if (end < start) {
    return res.status(400).json({ error: 'End date must be after start date' });
  }
  
  next();
};

module.exports = {
  validateStressInput,
  validateSleepInput,
  validateNutritionInput,
  validateMenstrualInput
};