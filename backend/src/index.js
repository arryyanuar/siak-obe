const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('express-async-errors'); // Error handler for async routes

const apiRoutes = require('./routes/api');
const startETLPipeline = require('./jobs/etl_cron');

const app = express();

// Start Background Jobs
startETLPipeline();

app.use(cors());
app.use(express.json());

// Main API routes
app.use('/api/v1', apiRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});
