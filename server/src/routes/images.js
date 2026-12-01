// GET /api/images/:id - returns one stored photo
const express = require('express');
const pool = require('../db');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ error: 'Image not found.' });

  const [rows] = await pool.query('SELECT mime_type, data FROM listing_images WHERE id = ?', [id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Image not found.' });

  res.set('Content-Type', rows[0].mime_type);
  res.set('Cache-Control', 'public, max-age=86400'); // an image id never changes its content
  res.send(rows[0].data);
}));

module.exports = router;
