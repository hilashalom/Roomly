// Roomly server entry point.
require('dotenv').config(); // must run before the other files read process.env

const fs = require('fs');
const path = require('path');
const express = require('express');
const pool = require('./db');

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET. Create server/.env from .env.example first.');
  process.exit(1);
}

const app = express();
app.use(express.json());

// API routes
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'not connected' });
  }
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/listings', require('./routes/listings'));
app.use('/api/images', require('./routes/images'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// In production the built React app (client/dist) is served by this same server
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// Central error handler: turns errors into a JSON message
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Each photo must be 2MB or smaller.' });
  }
  if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: 'You can upload up to 5 photos.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request data.' });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Roomly server running on port ${PORT}`));
