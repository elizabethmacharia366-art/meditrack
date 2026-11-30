const { Pool, neonConfig } = require('@neondatabase/serverless');

// Node.js does not provide a browser WebSocket global. The Neon driver uses a
// WebSocket transport for Pool connections, so provide the Node implementation
// for local scripts as well as Vercel's Node runtime.
if (typeof WebSocket === 'undefined') {
  neonConfig.webSocketConstructor = require('ws');
}

// Cache the connection across serverless invocations (Vercel reuses the
// Node.js process between requests when warm). Without this cache every
// request would create a brand-new connection, and queries would buffer
// while it is being established -> `users.findOne() buffering timed out`.
let cached = global.__neonPool;

async function connectDB() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL environment variable is not set');
  if (!cached) cached = global.__neonPool = new Pool({ connectionString: process.env.DATABASE_URL });
  await cached.query(`CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT,
    provider TEXT NOT NULL DEFAULT 'email', role TEXT NOT NULL DEFAULT 'patient',
    status TEXT NOT NULL DEFAULT 'pending', email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    department TEXT, ward TEXT, approved_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  return cached;
}

module.exports = connectDB;
