const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const url = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/serendi';
const pool = new Pool({
  connectionString: url,
  ssl: process.env.PGSSL === 'require' ? { rejectUnauthorized: false } : false,
  max: 10
});

const q = (text, params) => pool.query(text, params).then(r => r.rows);
const one = (text, params) => pool.query(text, params).then(r => r.rows[0] || null);

async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const res = await fn({
      q: (t, p) => c.query(t, p).then(r => r.rows),
      one: (t, p) => c.query(t, p).then(r => r.rows[0] || null)
    });
    await c.query('COMMIT');
    return res;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}

async function migrate() {
  await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
}

async function dropAll() {
  await pool.query('DROP TABLE IF EXISTS trip_points, pay_bids, reminders, rx_requests, prescriptions, family, driver_shifts, support, wallet_tx, order_events, orders, items, users, partners, settings CASCADE');
}

module.exports = { pool, q, one, tx, migrate, dropAll };
