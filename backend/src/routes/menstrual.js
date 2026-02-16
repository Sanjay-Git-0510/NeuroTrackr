const express = require('express');
const router = express.Router();
const { analyzeMenstrualCycle } = require('../controllers/menstrualcontroller');
const { validateMenstrualInput } = require('../middleware/validator');

router.post('/analyze', validateMenstrualInput, analyzeMenstrualCycle);

module.exports = router;