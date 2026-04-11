-- NordicMart seed data
-- Password for all demo accounts is: nordic123

INSERT INTO retailers (name, email, password_hash, store_name, city) VALUES
('Erik Larsson', 'erik@larssonmat.se', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Larssons Mataffär', 'Stockholm'),
('Anna Björk', 'anna@bjorkbutik.no', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Björk Butikk', 'Oslo'),
('Mikael Virtanen', 'mikael@virtanen.fi', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Virtasen Kauppa', 'Helsinki')
ON CONFLICT DO NOTHING;

INSERT INTO products (sku, name, description, category, price_sek, unit, min_order_qty, stock_units) VALUES
('GRN-001', 'Organic Rolled Oats', 'Certified organic oats from Dalarna region', 'Grains', 45.00, 'kg', 5, 2400),
('GRN-002', 'Rye Flour 5kg', 'Stone-ground dark rye flour', 'Grains', 82.00, 'bag', 10, 1600),
('GRN-003', 'Whole Wheat Pasta', 'Durum wheat whole grain penne', 'Grains', 28.50, '500g', 20, 3200),
('DAI-001', 'Nordic Cheese Blend', 'Mixed Nordic hard cheeses, vacuum packed', 'Dairy', 120.00, 'kg', 3, 800),
('DAI-002', 'Swedish Butter 500g', 'Unsalted premium dairy butter', 'Dairy', 65.00, 'block', 12, 1200),
('DAI-003', 'Skyr Plain 1kg', 'Traditional Icelandic-style skyr', 'Dairy', 55.00, 'tub', 6, 950),
('SWE-001', 'Wildflower Honey 500g', 'Raw Nordic wildflower honey', 'Sweeteners', 140.00, 'jar', 6, 480),
('SWE-002', 'Birch Syrup 250ml', 'Artisan birch tree syrup', 'Sweeteners', 95.00, 'bottle', 4, 320),
('PRE-001', 'Lingonberry Jam 400g', 'Traditional Swedish lingonberry preserves', 'Preserves', 48.00, 'jar', 12, 1800),
('PRE-002', 'Cloudberry Jam 300g', 'Wild cloudberry preserve from Lapland', 'Preserves', 72.00, 'jar', 6, 640),
('VEG-001', 'Dried Mushroom Mix 200g', 'Forest-picked chanterelle and porcini blend', 'Vegetables', 110.00, 'bag', 5, 420),
('BEV-001', 'Elderflower Cordial 500ml', 'Natural elderflower concentrate', 'Beverages', 58.00, 'bottle', 12, 960)
ON CONFLICT DO NOTHING;

INSERT INTO orders (retailer_id, retailer_name, status, total_amount, notes) VALUES
(1, 'Larssons Mataffär', 'delivered', 1840.00, 'April monthly order'),
(1, 'Larssons Mataffär', 'confirmed', 960.00, 'Restock grains'),
(2, 'Björk Butikk', 'pending', 2250.00, 'Easter special order')
ON CONFLICT DO NOTHING;

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 20, 45.00),
(1, 4, 8, 120.00),
(1, 7, 6, 140.00),
(2, 2, 10, 82.00),
(2, 3, 20, 28.50),
(3, 1, 30, 45.00),
(3, 7, 6, 140.00),
(3, 9, 20, 48.00)
ON CONFLICT DO NOTHING;
