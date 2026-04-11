-- NordicMart seed schema + sample B2B catalog (educational)

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  unit VARCHAR(32) NOT NULL DEFAULT 'case',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  stock_units INTEGER NOT NULL DEFAULT 0 CHECK (stock_units >= 0)
);

INSERT INTO products (sku, name, unit, price_cents, stock_units) VALUES
  ('NM-OAT-12', 'Organic Rolled Oats 12kg', 'case', 4490, 220),
  ('NM-RYE-8', 'Nordic Dark Rye Flour 8kg', 'bag', 2890, 180),
  ('NM-JAM-6', 'Lingonberry Jam 6-pack', 'case', 1990, 95),
  ('NM-MILK-1', 'UHT Whole Milk 1L (24ct)', 'case', 3190, 400)
ON CONFLICT (sku) DO NOTHING;
