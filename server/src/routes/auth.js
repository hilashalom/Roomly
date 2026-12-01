// User accounts: register, login, and "who am I".
// Logging out is handled by the client, which simply deletes its token.
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { validateRegister, validateLogin, validateProfile } = require('../utils/validate');

const router = express.Router();

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, phone: row.phone };
}

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const error = validateRegister(req.body);
  if (error) return res.status(400).json({ error });

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const phone = req.body.phone.trim();

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  // Passwords are never stored as plain text, only as a bcrypt hash
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
    [name, email, phone, passwordHash]
  );

  const user = { id: result.insertId, name, email, phone };
  res.status(201).json({ token: createToken(user.id), user });
}));

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const error = validateLogin(req.body);
  if (error) return res.status(400).json({ error });

  const email = req.body.email.trim().toLowerCase();
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

  // The same message is used for "no such user" and "wrong password"
  const invalid = () => res.status(401).json({ error: 'Incorrect email or password.' });
  if (rows.length === 0) return invalid();

  const matches = await bcrypt.compare(req.body.password, rows[0].password_hash);
  if (!matches) return invalid();

  res.json({ token: createToken(rows[0].id), user: publicUser(rows[0]) });
}));

// GET /api/auth/me  - returns the logged-in user (used to restore a session)
router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, phone FROM users WHERE id = ?', [req.user.id]);
  if (rows.length === 0) return res.status(401).json({ error: 'Please log in again.' });
  res.json({ user: publicUser(rows[0]) });
}));

// PUT /api/auth/me  - update the logged-in user's name and phone
router.put('/me', requireAuth, asyncHandler(async (req, res) => {
  const error = validateProfile(req.body);
  if (error) return res.status(400).json({ error });

  await pool.query('UPDATE users SET name = ?, phone = ? WHERE id = ?',
    [req.body.name.trim(), req.body.phone.trim(), req.user.id]);

  const [rows] = await pool.query('SELECT id, name, email, phone FROM users WHERE id = ?', [req.user.id]);
  if (rows.length === 0) return res.status(401).json({ error: 'Please log in again.' });
  res.json({ user: publicUser(rows[0]) });
}));

module.exports = router;
