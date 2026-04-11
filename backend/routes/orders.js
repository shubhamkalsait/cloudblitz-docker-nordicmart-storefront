const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/orders — list orders for a retailer
router.get('/', async (req, res) => {
  try {
    const { retailer_id } = req.query;
    let query = `
      SELECT o.*, json_agg(
        json_build_object(
          'product_id', oi.product_id,
          'product_name', p.name,
          'quantity', oi.quantity,
          'unit_price', oi.unit_price
        )
      ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
    `;
    const params = [];
    if (retailer_id) {
      params.push(retailer_id);
      query += ` WHERE o.retailer_id = $1`;
    }
    query += ' GROUP BY o.id ORDER BY o.created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', async (req, res) => {
  try {
    const orderRes = await db.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (orderRes.rows.length === 0) return res.status(404).json({ error: 'Order not found' });

    const itemsRes = await db.query(
      `SELECT oi.*, p.name AS product_name, p.unit FROM order_items oi
       JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $1`,
      [req.params.id]
    );
    res.json({ ...orderRes.rows[0], items: itemsRes.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders — create a new order
router.post('/', async (req, res) => {
  const client = await db.connect();
  try {
    const { retailer_id, retailer_name, items, notes } = req.body;
    if (!retailer_id || !items || items.length === 0) {
      return res.status(400).json({ error: 'retailer_id and items are required' });
    }

    await client.query('BEGIN');

    const total = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
    const orderRes = await client.query(
      `INSERT INTO orders (retailer_id, retailer_name, total_amount, notes, status)
       VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
      [retailer_id, retailer_name, total, notes || null]
    );
    const order = orderRes.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.product_id, item.quantity, item.unit_price]
      );
    }

    await client.query('COMMIT');
    res.status(201).json(order);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const result = await db.query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
