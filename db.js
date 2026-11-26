const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Render 内网地址不需要 SSL；用 External 地址时必须打开（DATABASE_SSL=true）
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  nickname      TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS items (
  id          SERIAL PRIMARY KEY,
  owner_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  category    TEXT NOT NULL DEFAULT 'other',
  price       NUMERIC(10,2) NOT NULL DEFAULT 0,
  quantity    INTEGER NOT NULL DEFAULT 1,
  description TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'on',
  image_data  BYTEA,
  image_mime  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS items_owner_idx ON items (owner_id);
CREATE INDEX IF NOT EXISTS items_status_idx ON items (status);

-- 分类改成稳定的英文 key，旧的中文值在这里归一化（可重复执行）
UPDATE items SET category = 'clothing'    WHERE category = '衣服';
UPDATE items SET category = 'jewelry'     WHERE category = '珠宝';
UPDATE items SET category = 'accessories' WHERE category = '配饰';
UPDATE items SET category = 'other'       WHERE category = '其他';
UPDATE items SET category = 'other'       WHERE category NOT IN ('clothing','jewelry','accessories','other');
`;

async function ensureSchema() {
  await pool.query(SCHEMA);
}

module.exports = { pool, ensureSchema };
