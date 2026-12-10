-- A small made-up shop. Money is in cents so sums never have rounding errors.
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL
);

CREATE TABLE products (
  product_id  INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  price_cents INTEGER NOT NULL      -- today's list price
);

CREATE TABLE orders (
  order_id    INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (customer_id),
  ordered_at  TEXT NOT NULL,        -- ISO 8601, always UTC: 'YYYY-MM-DDTHH:MM:SSZ'
  status      TEXT NOT NULL         -- 'paid', 'pending' or 'refunded'
);

-- One row per product in an order. An order can have no items yet.
CREATE TABLE order_items (
  order_id         INTEGER NOT NULL REFERENCES orders (order_id),
  product_id       INTEGER NOT NULL REFERENCES products (product_id),
  quantity         INTEGER NOT NULL,
  unit_price_cents INTEGER NOT NULL, -- the price paid for one, which can differ from price_cents
  PRIMARY KEY (order_id, product_id)
);

INSERT INTO customers VALUES
  (1, 'Priya Shah',   'priya@example.com'),
  (2, 'Ben Carter',   'ben@example.com'),
  (3, 'Zoe Clarke',   'zoe@example.com'),
  (4, 'Amara Okafor', 'amara@example.com'),
  (5, 'Hugo Martin',  'hugo@example.com'),
  (6, 'Chen Wei',     'chen@example.com');

INSERT INTO products VALUES
  (1,  'Blue Mug',     'Kitchen',  800),
  (2,  'Tea Towel',    'Kitchen',  400),
  (3,  'Chef Knife',   'Kitchen', 4500),
  (4,  'Spice Rack',   'Kitchen', 1500),
  (5,  'Oven Glove',   'Kitchen', 1200),
  (6,  'Trowel',       'Garden',   600),
  (7,  'Seed Tray',    'Garden',   600),
  (8,  'Watering Can', 'Garden',  1800),
  (9,  'Notebook',     'Office',   350),
  (10, 'Desk Lamp',    'Office',  3200),
  (11, 'Stapler',      'Office',   900),
  (12, 'Salad Bowl',   'Kitchen', 2200);

INSERT INTO orders VALUES
  (1,  1, '2026-01-05T09:00:00Z', 'paid'),
  (2,  2, '2026-01-12T14:30:00Z', 'paid'),
  (3,  1, '2026-01-20T08:15:00Z', 'paid'),
  (4,  3, '2026-02-02T10:00:00Z', 'paid'),
  (5,  2, '2026-02-14T16:45:00Z', 'refunded'),
  (6,  4, '2026-02-20T11:00:00Z', 'paid'),
  (7,  5, '2026-03-03T12:00:00Z', 'pending'),
  (8,  1, '2026-04-07T09:30:00Z', 'paid'),
  (9,  3, '2026-04-07T09:30:00Z', 'paid'),
  (10, 2, '2026-04-18T19:00:00Z', 'paid'),
  (11, 4, '2026-05-09T13:20:00Z', 'paid'),
  (12, 1, '2026-05-22T10:00:00Z', 'paid'),
  (13, 1, '2026-05-22T10:00:00Z', 'paid');

INSERT INTO order_items VALUES
  (1,  1,  2,  800), (1,  9, 3,  350),
  (2,  3,  1, 4500), (2,  6, 2,  600),
  (3,  2,  2,  400),
  (4,  1,  4,  800), (4,  8, 1, 1800),
  (5,  3,  2, 4500),
  (6,  4,  2, 1500), (6,  7, 3,  600),
  (7,  11, 1,  900), (7,  1, 5,  800),
  (8,  3,  3, 4500), (8,  9, 5,  350),
  (9,  6,  3,  600), (9, 10, 1, 3200),
  (10, 1,  1,  750), (10, 5, 1, 1200), (10, 2, 2, 400),
  (11, 7,  2,  600), (11, 8, 1, 1800), (11, 10, 1, 3200),
  (12, 4,  2, 1500),
  (13, 1,  3,  800), (13, 3, 2, 4500);
