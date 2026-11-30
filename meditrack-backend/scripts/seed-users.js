/* eslint-disable no-console */
// Creates (or restores) safe local demo accounts without deleting any data.
// This is intentionally separate from seed.js, which creates the sample
// clinical records and clears the database first.
require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.MONGO_DB || 'meditrack';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || process.env.ADMIN_SECRET;
const STAFF_PASSWORD = process.env.SEED_USER_PASSWORD || 'password123';

const DNS_SERVERS = (process.env.DNS_SERVERS || '1.1.1.1,8.8.8.8')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);

try {
  dns.setServers(DNS_SERVERS);
} catch (_) {
  // Keep the operating system DNS configuration when custom DNS is unavailable.
}

const users = [
  { name: 'System Admin', email: 'admin@meditrack.test', role: 'admin', password: ADMIN_PASSWORD },
  { name: 'Dr. Aisha Mwangi', email: 'aisha@meditrack.test', role: 'doctor', password: STAFF_PASSWORD },
  { name: 'Dr. Brian Otieno', email: 'brian@meditrack.test', role: 'doctor', password: STAFF_PASSWORD },
  { name: 'Jane Doe', email: 'jane@meditrack.test', role: 'patient', password: STAFF_PASSWORD },
  { name: 'John Kamau', email: 'john@meditrack.test', role: 'patient', password: STAFF_PASSWORD },
  { name: 'Nurse Faith Wanjiku', email: 'faith@meditrack.test', role: 'nurse', password: STAFF_PASSWORD, department: 'General Ward', ward: 'Ward A' },
  { name: 'Tech Kevin Muli', email: 'kevin@meditrack.test', role: 'technician', password: STAFF_PASSWORD, department: 'Laboratory', ward: 'Lab 1' },
];

async function ensureUser(data) {
  const existing = await User.findOne({ email: data.email }).select('+password');
  if (existing) {
    if (existing.role !== data.role) {
      throw new Error(`${data.email} already exists with role ${existing.role}, not ${data.role}`);
    }

    existing.name = data.name;
    existing.status = 'approved';
    existing.emailVerified = true;
    existing.department = data.department;
    existing.ward = data.ward;
    if (!existing.approvedAt) existing.approvedAt = new Date();
    await existing.save();
    return { user: existing, created: false };
  }

  const user = await User.create({
    ...data,
    provider: 'email',
    status: 'approved',
    emailVerified: true,
    approvedAt: new Date(),
  });
  return { user, created: true };
}

async function run() {
  if (!MONGO_URI) throw new Error('MONGO_URI is required to seed users. Copy .env.example to .env first.');
  if (!ADMIN_PASSWORD) throw new Error('ADMIN_SECRET or SEED_ADMIN_PASSWORD is required to seed the admin user.');

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME, serverSelectionTimeoutMS: 15000 });
  let created = 0;
  let restored = 0;

  try {
    for (const data of users) {
      const result = await ensureUser(data);
      if (result.created) created += 1;
      else restored += 1;
    }

    console.log(`[seed:users] Complete: ${created} created, ${restored} restored. No existing data was deleted.`);
    console.table(users.map(({ role, email, password }) => ({ role, email, password })));
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error('[seed:users]', error.message);
  process.exitCode = 1;
});
