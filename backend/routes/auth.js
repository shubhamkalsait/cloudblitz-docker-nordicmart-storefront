const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const result = await db.query('SELECT * FROM retailers WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const retailer = result.rows[0];
    const valid = await bcrypt.compare(password, retailer.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    // Simple session token (for demo purposes — no JWT library needed)
    const token = Buffer.from(`${retailer.id}:${Date.now()}`).toString('base64');

    res.json({
      token,
      retailer: {
        id: retailer.id,
        name: retailer.name,
        email: retailer.email,
        store_name: retailer.store_name,
        city: retailer.city,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me — verify token and return user info
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const retailerId = decoded.split(':')[0];

    const result = await db.query(
      'SELECT id, name, email, store_name, city FROM retailers WHERE id = $1',
      [retailerId]
    );
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid token' });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
