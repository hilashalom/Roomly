// GET /api/categories - the fixed list of categories
const express = require('express');
const pool = require('../db');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY id');
  res.json(rows);
}));

module.exports = router;
