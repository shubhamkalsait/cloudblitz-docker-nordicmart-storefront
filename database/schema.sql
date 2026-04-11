-- NordicMart B2B Wholesale Database Schema

CREATE TABLE IF NOT EXISTS retailers (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  store_name  VARCHAR(150),
  city        VARCHAR(100),
  country     VARCHAR(50) DEFAULT 'Sweden',
  created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id           SERIAL PRIMARY KEY,
  sku          VARCHAR(50) UNIQUE NOT NULL,
  name         VARCHAR(200) NOT NULL,
  description  TEXT,
  category     VARCHAR(100) NOT NULL,
  price_sek    NUMERIC(10,2) NOT NULL,
  unit         VARCHAR(30) DEFAULT 'kg',
  min_order_qty INT DEFAULT 1,
  stock_units  INT DEFAULT 0,
  in_stock     BOOLEAN DEFAULT true,
  image_url    VARCHAR(500),
  created_at   TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id            SERIAL PRIMARY KEY,
  retailer_id   INT NOT NULL REFERENCES retailers(id),
  retailer_name VARCHAR(150),
  status        VARCHAR(30) DEFAULT 'pending',
  total_amount  NUMERIC(12,2) DEFAULT 0,
  notes         TEXT,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id          SERIAL PRIMARY KEY,
  order_id    INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  INT NOT NULL REFERENCES products(id),
  quantity    INT NOT NULL CHECK (quantity > 0),
  unit_price  NUMERIC(10,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_retailer ON orders(retailer_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
