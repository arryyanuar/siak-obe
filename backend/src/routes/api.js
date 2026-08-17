const express = require('express');
const router = express.Router();

// Health Check
router.get('/health', (req, res) => {
  res.json({ status: 'SIAK-OBE API is running' });
});

// Authentication Routes
router.use('/auth', require('../auth/authRoutes'));

// Interactive Forms Routes
router.use('/curriculum', require('./curriculumRoutes'));
router.use('/grades', require('./gradeRoutes'));

module.exports = router;
