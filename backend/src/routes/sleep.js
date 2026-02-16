const express = require('express');
const router = express.Router();

const { analyzeSleep } = require('../controllers/sleepcontroller');

router.post('/analyze', analyzeSleep);

module.exports = router;