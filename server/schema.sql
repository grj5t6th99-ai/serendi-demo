CREATE TABLE IF NOT EXISTS partners (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('hotel','restaurant','caterer','rental','pharmacy')),
  name TEXT NOT NULL,
  city TEXT,
  area TEXT,
  rating NUMERIC(2,1) DEFAULT 4.5,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  open BOOLEAN NOT NULL DEFAULT TRUE,
  commission NUMERIC(5,3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('customer','partner','driver','admin','agent')),
  lang TEXT NOT NULL DEFAULT 'en',
  wallet NUMERIC(12,2) NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  pass BOOLEAN NOT NULL DEFAULT FALSE,
  partner_id INTEGER REFERENCES partners(id) ON DELETE SET NULL,
  vehicle TEXT,
  plate TEXT,
  online BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  partner_id INTEGER NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('room','menu','package','vehicle','product')),
  name TEXT NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  ref TEXT UNIQUE,
  service TEXT NOT NULL,
  customer_id INTEGER NOT NULL REFERENCES users(id),
  partner_id INTEGER REFERENCES partners(id),
  driver_id INTEGER REFERENCES users(id),
  booked_by INTEGER REFERENCES users(id),
  status TEXT NOT NULL,
  title TEXT NOT NULL,
  sub TEXT,
  amount NUMERIC(12,2) NOT NULL,
  commission NUMERIC(12,2) NOT NULL DEFAULT 0,
  driver_pay NUMERIC(12,2) NOT NULL DEFAULT 0,
  pay_method TEXT NOT NULL,
  paid BOOLEAN NOT NULL DEFAULT FALSE,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  priority BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS orders_partner ON orders(partner_id);
CREATE INDEX IF NOT EXISTS orders_driver ON orders(driver_id);
CREATE INDEX IF NOT EXISTS orders_status ON orders(status);

CREATE TABLE IF NOT EXISTS order_events (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  actor TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wallet_tx (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  amount NUMERIC(12,2) NOT NULL,
  kind TEXT NOT NULL,
  note TEXT,
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES users(id),
  from_role TEXT NOT NULL,
  author TEXT,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION;
ALTER TABLE users ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;
ALTER TABLE users ADD COLUMN IF NOT EXISTS loc_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS sim BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS driver_shifts (
  id SERIAL PRIMARY KEY,
  driver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS shifts_driver ON driver_shifts(driver_id);

-- Pharmacy (added later: widen the checks on databases created before it existed)
ALTER TABLE partners DROP CONSTRAINT IF EXISTS partners_type_check;
ALTER TABLE partners ADD CONSTRAINT partners_type_check CHECK (type IN ('hotel','restaurant','caterer','rental','pharmacy'));
ALTER TABLE items DROP CONSTRAINT IF EXISTS items_kind_check;
ALTER TABLE items ADD CONSTRAINT items_kind_check CHECK (kind IN ('room','menu','package','vehicle','product'));

CREATE TABLE IF NOT EXISTS family (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relation TEXT,
  address TEXT
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id INTEGER REFERENCES family(id) ON DELETE SET NULL,
  patient TEXT,
  mime TEXT NOT NULL,
  file BYTEA NOT NULL,
  hash TEXT NOT NULL,
  verdict TEXT NOT NULL DEFAULT 'review',
  reason TEXT,
  checks JSONB NOT NULL DEFAULT '[]'::jsonb,
  reading JSONB NOT NULL DEFAULT '{}'::jsonb,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rx_hash ON prescriptions(hash);

CREATE TABLE IF NOT EXISTS rx_requests (
  id SERIAL PRIMARY KEY,
  prescription_id INTEGER NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  partner_id INTEGER NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'new',
  quote JSONB,
  note TEXT,
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reminders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_on DATE NOT NULL,
  prescription_id INTEGER REFERENCES prescriptions(id) ON DELETE SET NULL,
  done BOOLEAN NOT NULL DEFAULT FALSE
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS profit NUMERIC(12,2);
CREATE TABLE IF NOT EXISTS trip_points (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  driver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS trip_points_order ON trip_points(order_id, id);
CREATE TABLE IF NOT EXISTS pay_bids (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  driver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offered NUMERIC(12,2) NOT NULL,
  ask NUMERIC(12,2) NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  counter NUMERIC(12,2),
  decided_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Markets: Sri Lanka, Pakistan, Bangladesh, India. Amounts on an order are in its own currency; fx = LKR per 1 unit, for reports.
ALTER TABLE partners ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'LK';
ALTER TABLE users ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'LK';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'LK';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'LKR';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fx NUMERIC(14,6) NOT NULL DEFAULT 1;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pay_currency TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pay_amount NUMERIC(12,2);
ALTER TABLE family ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'LK';
ALTER TABLE family ADD COLUMN IF NOT EXISTS phone TEXT;
