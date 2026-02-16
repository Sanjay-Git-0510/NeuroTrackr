const express = require('express');
const router = express.Router();
const { analyzeStress } = require('../controllers/stresscontroller');
const { validateStressInput } = require('../middleware/validator');

router.post('/analyze', validateStressInput, analyzeStress);

module.exports = router;