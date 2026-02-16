const express = require('express');
const router = express.Router();
const { analyzeNutrition } = require('../controllers/nutritioncontroller');
const { validateNutritionInput } = require('../middleware/validator');

router.post('/analyze', validateNutritionInput, analyzeNutrition);

module.exports = router;