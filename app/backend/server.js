import express from 'express';
import pg from 'pg';

const { Pool } = pg;
const app = express();
const port = Number(process.env.API_PORT || 3000);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
});

app.disable('x-powered-by');
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'nordicmart-api',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', component: 'api' });
});

app.get('/api/products', async (_req, res) => {
  try {
    const r = await pool.query(
      'SELECT id, sku, name, unit, price_cents, stock_units FROM products ORDER BY id ASC'
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'database_unavailable' });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`nordicmart-api listening on ${port}`);
});
