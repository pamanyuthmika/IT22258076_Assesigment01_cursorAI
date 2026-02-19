// Main Express application setup
// This file wires up middleware, routes, and server startup.

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Load configuration from environment variables with sane defaults.
const PORT = process.env.PORT || 5000;

// Enable CORS so the frontend (served from a different origin) can call the API.
app.use(cors());

// Parse incoming JSON payloads.
app.use(express.json());

// Health check endpoint to quickly verify that the backend is running
// and expose a tiny bit of diagnostic info.
app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptimeSeconds: process.uptime(),
  });
});

// Mount authentication routes at the root.
app.use('/', authRoutes);

// Global error handler fallback (for unexpected errors).
// If a route calls `next(err)` without handling it, this will return a 500.
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({
    error: 'Internal server error',
  });
});

// Start the HTTP server.
app.listen(PORT, () => {
  console.log(`Auth API listening on http://localhost:${PORT}`);
});

